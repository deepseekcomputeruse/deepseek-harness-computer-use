import AppKit
import ApplicationServices
import ScreenCaptureKit
import Carbon

typealias Object = [String: Any]
func onMain<T>(_ body: () throws -> T) rethrows -> T {
    if Thread.isMainThread { return try body() }
    return try DispatchQueue.main.sync(execute: body)
}
func ax(_ element: AXUIElement, _ name: String) -> CFTypeRef? {
    var value: CFTypeRef?
    return AXUIElementCopyAttributeValue(element, name as CFString, &value) == .success ? value : nil
}
func axRect(_ element: AXUIElement) -> CGRect? {
    guard let p = ax(element, kAXPositionAttribute), let s = ax(element, kAXSizeAttribute), CFGetTypeID(p) == AXValueGetTypeID(), CFGetTypeID(s) == AXValueGetTypeID() else { return nil }
    var point = CGPoint.zero, size = CGSize.zero
    guard AXValueGetValue(p as! AXValue, .cgPoint, &point), AXValueGetValue(s as! AXValue, .cgSize, &size) else { return nil }
    return CGRect(origin: point, size: size)
}
func rectObject(_ r: CGRect) -> Object { ["x": r.minX, "y": r.minY, "width": r.width, "height": r.height] }

final class EscapeMonitor {
    private let lock = NSLock()
    private var stopped = false
    private var interrupted = false
    private var healthy = true
    var tap: CFMachPort?
    var source: CFRunLoopSource?
    var isStopped: Bool { lock.lock(); defer { lock.unlock() }; return stopped }
    var isHealthy: Bool { lock.lock(); defer { lock.unlock() }; return healthy && tap != nil }
    func resetInterruption() { lock.lock(); interrupted = false; lock.unlock() }
    func checkInterruption() throws { lock.lock(); defer { lock.unlock() }; if interrupted { throw ToolFailure("user_interrupted", "Physical keyboard or pointer input interrupted automation; observe again") } }
    func install() {
        guard tap == nil, CGPreflightListenEventAccess() else { return }
        let mask = [CGEventType.keyDown, .leftMouseDown, .rightMouseDown, .mouseMoved, .scrollWheel].reduce(CGEventMask(0)) { $0 | (CGEventMask(1) << $1.rawValue) }
        tap = CGEvent.tapCreate(tap: .cgSessionEventTap, place: .headInsertEventTap, options: .listenOnly, eventsOfInterest: mask, callback: { _, type, event, context in
            let monitor = Unmanaged<EscapeMonitor>.fromOpaque(context!).takeUnretainedValue()
            monitor.lock.lock(); defer { monitor.lock.unlock() }
            if type == .tapDisabledByTimeout || type == .tapDisabledByUserInput { monitor.healthy = false; return Unmanaged.passUnretained(event) }
            let tag = event.getIntegerValueField(.eventSourceUserData)
            let state = event.getIntegerValueField(.eventSourceStateID), pid = event.getIntegerValueField(.eventSourceUnixProcessID)
            if type == .keyDown && MacRules.physicalEscape(key: event.getIntegerValueField(.keyboardEventKeycode), sourceState: state, sourcePID: pid, tag: tag) { monitor.stopped = true }
            else if tag != MacRules.injectedTag && state == 1 && pid == 0 { monitor.interrupted = true }
            return Unmanaged.passUnretained(event)
        }, userInfo: Unmanaged.passUnretained(self).toOpaque())
        if let tap {
            source = CFMachPortCreateRunLoopSource(kCFAllocatorDefault, tap, 0)
            CFRunLoopAddSource(CFRunLoopGetMain(), source, .commonModes)
            CGEvent.tapEnable(tap: tap, enable: true)
        }
    }
}

final class BorderView: NSView {
    override var isOpaque: Bool { false }
    override func draw(_ dirtyRect: NSRect) {
        let width = CGFloat(MacRules.borderDepth)
        NSGraphicsContext.current?.shouldAntialias = false
        for i in stride(from: width, through: 0, by: -1) {
            let (red,green,blue,alpha) = MacRules.borderColor(Double(i))
            NSColor(calibratedRed: red, green: green, blue: blue, alpha: alpha).setStroke()
            let r = bounds.insetBy(dx: i + 0.5, dy: i + 0.5)
            let p = NSBezierPath(rect: r); p.lineWidth = 1; p.stroke()
        }
    }
}
final class ActivityOverlay {
    var panels = [NSPanel]()
    var expires = Date.distantPast
    func hide() { for panel in panels { panel.orderOut(nil) }; panels.removeAll(); expires = .distantPast }
    func show(ttl: Double) {
        expires = Date().addingTimeInterval(min(15, max(0.5, ttl)))
        guard panels.isEmpty else { return }
        for screen in NSScreen.screens {
            let panel = NSPanel(contentRect: screen.frame, styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
            panel.isOpaque = false; panel.backgroundColor = .clear; panel.hasShadow = false
            panel.level = .screenSaver; panel.ignoresMouseEvents = true; panel.hidesOnDeactivate = false
            panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .stationary]
            let view = BorderView(frame: NSRect(origin: .zero, size: screen.frame.size))
            panel.contentView = view
            if screen == NSScreen.main {
                let label = NSTextField(labelWithString: "DeepSeek is using your computer  ·  Esc to stop")
                label.font = .systemFont(ofSize: 22, weight: .medium); label.textColor = .white; label.alignment = .center
                let bannerWidth = min(720,view.bounds.width-48), bannerHeight = CGFloat(MacRules.bannerHeight)
                let box = NSView(frame: NSRect(x: (view.bounds.width - bannerWidth) / 2, y: view.bounds.height - bannerHeight - 28, width: bannerWidth, height: bannerHeight))
                box.wantsLayer = true; box.layer?.backgroundColor = NSColor(calibratedRed: 0.02, green: 0.32, blue: 0.88, alpha: 1).cgColor; box.layer?.cornerRadius = 9
                label.frame = NSRect(x: 12, y: (bannerHeight-30)/2, width: bannerWidth-24, height: 30); box.addSubview(label); view.addSubview(box)
            }
            panel.orderFrontRegardless(); panels.append(panel)
        }
    }
}

struct MacWindow {
    let id: CGWindowID
    let pid: pid_t
    let bounds: CGRect
    let title: String
    let app: NSRunningApplication
    var identity: String { app.bundleURL?.path ?? app.bundleIdentifier ?? "" }
    var object: Object {
        ["id": Int(id), "title": title, "bounds": rectObject(bounds), "isVisible": true,
         "app": ["id": identity, "executablePath": identity, "bundleId": app.bundleIdentifier ?? "", "name": app.localizedName ?? identity, "displayName": app.localizedName ?? identity, "pid": Int(pid)]]
    }
}
struct Snapshot {
    let window: MacWindow
    let at: Date
    let ttl: Double
    let elements: [AXUIElement]
    let summaries: [Object]
    let screenshotID: String
}

final class Desktop {
    let monitor = EscapeMonitor()
    let overlay = ActivityOverlay()
    var snapshots = [CGWindowID: Snapshot]()
    var approvals = Set<String>()
    var requireApproval = true
    var deadline = Date.distantFuture
    var cancelFile = ""
    var maxClickHold = 5000
    private var heldKeys = [CGKeyCode]()
    private var heldMouse: (CGMouseButton, CGPoint)?
    private let eventSource = CGEventSource(stateID: .privateState)!

    func permissions() -> Object {
        ["accessibility": AXIsProcessTrusted(), "screenRecording": CGPreflightScreenCaptureAccess(), "inputMonitoring": CGPreflightListenEventAccess(), "escapeMonitor": monitor.isHealthy,
         "instructions": "Grant permissions to DeepSeek Computer Use in macOS System Settings > Privacy & Security, then restart the companion. Permission prompts cannot be approved by the plugin."]
    }
    func check(_ input: Bool = false) throws {
        if monitor.isStopped { throw ToolFailure("cancelled_by_user", "Physical Escape stopped Computer Use") }
        if Date() > deadline { throw ToolFailure("timeout", "Native request budget expired") }
        if !cancelFile.isEmpty && FileManager.default.fileExists(atPath: cancelFile) { throw ToolFailure("cancelled", "Request was cancelled") }
        if input {
            guard AXIsProcessTrusted(), monitor.isHealthy else { throw ToolFailure("MAC_PERMISSIONS_REQUIRED", "Accessibility and a functioning Input Monitoring Escape listener are required before input") }
            try monitor.checkInterruption()
            guard onMain({ !overlay.panels.isEmpty && overlay.expires > Date() }) else { throw ToolFailure("ACTIVITY_INDICATOR_REQUIRED", "The visible activity indicator lease expired") }
            let session = CGSessionCopyCurrentDictionary() as? [String: Any]
            guard session?["CGSSessionScreenIsLocked"] as? Bool != true, session?["kCGSSessionOnConsoleKey"] as? Bool != false else { throw ToolFailure("desktop_locked", "Unlock the active desktop before computer use") }
        }
    }
    func pause(_ seconds: Double, input: Bool = true) throws {
        let until = Date().addingTimeInterval(seconds)
        repeat { try check(input); Thread.sleep(forTimeInterval: 0.008) } while Date() < until
    }
    func windows() -> [MacWindow] {
        guard let rows = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [Object] else { return [] }
        return rows.compactMap { row in
            guard (row[kCGWindowLayer as String] as? Int) == 0,
                  let id = row[kCGWindowNumber as String] as? UInt32, let pid = row[kCGWindowOwnerPID as String] as? Int32,
                  let app = NSRunningApplication(processIdentifier: pid), pid != getpid(),
                  let geometry = row[kCGWindowBounds as String] as? [String: Any], let bounds = CGRect(dictionaryRepresentation: geometry as CFDictionary), bounds.width > 20, bounds.height > 20 else { return nil }
            return MacWindow(id: id, pid: pid, bounds: bounds, title: row[kCGWindowName as String] as? String ?? "", app: app)
        }
    }
    func resolve(_ params: Object) throws -> MacWindow {
        guard let ref = params["window"] as? Object, let number = ref["id"] as? NSNumber,
              let window = windows().first(where: { $0.id == number.uint32Value }) else { throw ToolFailure("WINDOW_NOT_FOUND", "Choose a current window from list_windows") }
        guard MacRules.appAllowed(window.identity + " " + (window.app.localizedName ?? "") + " " + (window.app.bundleIdentifier ?? "")) else { throw ToolFailure("hard_denied", "This application requires manual control") }
        if requireApproval && !approvals.contains(window.identity.lowercased()) { throw ToolFailure("app_not_approved", "Approve the application through the plugin before accessing its window") }
        return window
    }
    func axWindow(_ window: MacWindow) throws -> AXUIElement {
        guard AXIsProcessTrusted() else { throw ToolFailure("MAC_PERMISSIONS_REQUIRED", "Accessibility permission is required") }
        let app = AXUIElementCreateApplication(window.pid)
        AXUIElementSetMessagingTimeout(app, 0.3)
        let candidates = (ax(app, kAXWindowsAttribute) as? [AXUIElement] ?? []).filter { el in
            guard let rect = axRect(el) else { return false }
            return abs(rect.minX - window.bounds.minX) < 3 && abs(rect.minY - window.bounds.minY) < 3 && abs(rect.width - window.bounds.width) < 3 && abs(rect.height - window.bounds.height) < 3
        }
        guard candidates.count == 1 else { throw ToolFailure("WINDOW_NOT_UNIQUE", "Cannot uniquely bind the accessibility window to its desktop geometry") }
        return candidates[0]
    }
    func secureFocus(_ window: MacWindow) throws -> AXUIElement? {
        let focused = ax(AXUIElementCreateApplication(window.pid), kAXFocusedUIElementAttribute)
        guard let focused, CFGetTypeID(focused) == AXUIElementGetTypeID() else { return nil }
        let element = focused as! AXUIElement
        let subrole = ax(element, kAXSubroleAttribute) as? String ?? ""
        if subrole == kAXSecureTextFieldSubrole || subrole.lowercased().contains("secure") { throw ToolFailure("SENSITIVE_INPUT_HANDOFF", "Password and secure fields require the user; no input or capture was performed") }
        return element
    }
    func sameWindow(_ before: MacWindow, _ after: MacWindow) -> Bool {
        before.pid == after.pid && before.identity == after.identity && before.bounds == after.bounds
    }
    func focusedWindow(_ window: MacWindow) throws {
        guard NSWorkspace.shared.frontmostApplication?.processIdentifier == window.pid else { throw ToolFailure("FOCUS_NOT_VERIFIED", "Target application is not in the foreground") }
        let app = AXUIElementCreateApplication(window.pid)
        guard let focused = ax(app, kAXFocusedWindowAttribute), CFGetTypeID(focused) == AXUIElementGetTypeID(), let r = axRect(focused as! AXUIElement), r == window.bounds else { throw ToolFailure("FOCUS_NOT_VERIFIED", "Target window did not gain verified focus") }
        _ = try secureFocus(window)
    }
    func activate(_ window: MacWindow) throws {
        try check(true)
        let target = try axWindow(window)
        onMain { _ = window.app.activate(options: []) }
        AXUIElementPerformAction(target, kAXRaiseAction as CFString)
        try pause(0.12)
        try focusedWindow(window)
    }
    func fresh(_ window: MacWindow) throws -> Snapshot {
        guard let snap = snapshots[window.id], Date().timeIntervalSince(snap.at) <= snap.ttl, sameWindow(window, snap.window) else { throw ToolFailure("fresh_observation_required", "Observe this window again before input; its geometry or owner changed, or the snapshot expired") }
        return snap
    }
    func validate(_ window: MacWindow) throws {
        try check(true)
        guard let current = windows().first(where: { $0.id == window.id }), sameWindow(window, current) else { throw ToolFailure("WINDOW_CHANGED", "Window geometry or owner changed before input") }
        try focusedWindow(window)
    }
    func point(_ p: Object, _ window: MacWindow, x: String = "x", y: String = "y") throws -> CGPoint {
        let snap = try fresh(window)
        if let index = p["element_index"] as? Int {
            guard snap.elements.indices.contains(index), let r = axRect(snap.elements[index]),
                  let previousX = snap.summaries[index]["x"] as? CGFloat, let previousY = snap.summaries[index]["y"] as? CGFloat,
                  let previousWidth = snap.summaries[index]["width"] as? CGFloat, let previousHeight = snap.summaries[index]["height"] as? CGFloat,
                  abs(r.minX - previousX) < 2, abs(r.minY - previousY) < 2, abs(r.width - previousWidth) < 2, abs(r.height - previousHeight) < 2,
                  ax(snap.elements[index], kAXRoleAttribute) as? String == snap.summaries[index]["nativeRole"] as? String else { throw ToolFailure("stale_element", "Target moved or is no longer accessible; observe again") }
            let subrole = ax(snap.elements[index], kAXSubroleAttribute) as? String ?? ""
            guard !subrole.lowercased().contains("secure") else { throw ToolFailure("SENSITIVE_INPUT_HANDOFF", "Secure fields require manual user input") }
            let name = (ax(snap.elements[index], kAXTitleAttribute) as? String).flatMap { $0.isEmpty ? nil : $0 } ?? ax(snap.elements[index], kAXDescriptionAttribute) as? String ?? ""
            guard String(name.prefix(1000)) == snap.summaries[index]["name"] as? String else { throw ToolFailure("stale_element", "Target identity changed; observe again") }
            return try boundedPoint(CGPoint(x: r.midX, y: r.midY), window)
        }
        guard let px = p[x] as? Double, let py = p[y] as? Double, px.isFinite, py.isFinite else { throw ToolFailure("invalid_arguments", "Coordinates or an observed element are required") }
        if let id = p["screenshotId"] as? String, id != snap.screenshotID { throw ToolFailure("stale_screenshot", "Screenshot expired") }
        let relative = p["relative"] as? Bool == true
        let result = CGPoint(x: window.bounds.minX + (relative ? px / 1000 * window.bounds.width : px), y: window.bounds.minY + (relative ? py / 1000 * window.bounds.height : py))
        return try boundedPoint(result, window)
    }
    func boundedPoint(_ p: CGPoint, _ window: MacWindow) throws -> CGPoint {
        guard window.bounds.contains(p) else { throw ToolFailure("TARGET_OFFSCREEN", "Target is outside this window") }
        guard windows().first(where: { $0.bounds.contains(p) })?.id == window.id else { throw ToolFailure("POINTER_TARGET_CHANGED", "A different visible window covers this point") }
        // AX hit-testing also refuses an obscuring window belonging to another app.
        var element: AXUIElement?
        if AXUIElementCopyElementAtPosition(AXUIElementCreateSystemWide(), Float(p.x), Float(p.y), &element) == .success, let element {
            var pid: pid_t = 0; AXUIElementGetPid(element, &pid)
            guard pid == window.pid else { throw ToolFailure("POINTER_TARGET_CHANGED", "Another application covers this point") }
        } else { throw ToolFailure("POINTER_TARGET_UNVERIFIED", "Cannot verify the visible point owner") }
        return p
    }
    func post(_ event: CGEvent?) throws {
        guard let event else { throw ToolFailure("input_failed", "Could not allocate input event") }
        event.setIntegerValueField(.eventSourceUserData, value: MacRules.injectedTag)
        event.post(tap: .cghidEventTap)
    }
    func releaseInput() {
        for code in heldKeys.reversed() { try? post(CGEvent(keyboardEventSource: eventSource, virtualKey: code, keyDown: false)) }; heldKeys.removeAll()
        if let (button, p) = heldMouse {
            let type: CGEventType = button == .left ? .leftMouseUp : button == .right ? .rightMouseUp : .otherMouseUp
            try? post(CGEvent(mouseEventSource: eventSource, mouseType: type, mouseCursorPosition: p, mouseButton: button)); heldMouse = nil
        }
    }
    func move(_ target: CGPoint, window: MacWindow, dragging: Bool = false) throws {
        let start = CGEvent(source: nil)?.location ?? target
        for step in 1...18 {
            try validate(window)
            let t = Double(step) / 18, eased = t * t * (3 - 2 * t)
            let p = CGPoint(x: start.x + (target.x - start.x) * eased, y: start.y + (target.y - start.y) * eased)
            try post(CGEvent(mouseEventSource: eventSource, mouseType: dragging ? .leftMouseDragged : .mouseMoved, mouseCursorPosition: p, mouseButton: .left))
            if dragging { heldMouse = (.left, p) }
            try pause(0.008)
        }
        _ = try boundedPoint(target, window)
    }
    func key(_ chord: String, window: MacWindow) throws {
        let tokens = try MacRules.checkedKeys(chord)
        let map: [String: CGKeyCode] = ["a":0,"s":1,"d":2,"f":3,"h":4,"g":5,"z":6,"x":7,"c":8,"v":9,"b":11,"q":12,"w":13,"e":14,"r":15,"y":16,"t":17,"1":18,"2":19,"3":20,"4":21,"6":22,"5":23,"plus":24,"9":25,"7":26,"minus":27,"8":28,"0":29,"o":31,"u":32,"i":34,"p":35,"return":36,"enter":36,"l":37,"j":38,"k":40,"n":45,"m":46,"tab":48,"space":49,"backspace":51,"delete":117,"escape":53,"esc":53,"home":115,"end":119,"page_up":116,"page_down":121,"left":123,"right":124,"down":125,"up":126,"period":47,"comma":43,"slash":44]
        let modifiers: [String: (CGKeyCode, CGEventFlags)] = ["command":(55,.maskCommand),"cmd":(55,.maskCommand),"meta":(55,.maskCommand),"meta_l":(55,.maskCommand),"super_l":(55,.maskCommand),"control":(59,.maskControl),"ctrl":(59,.maskControl),"control_l":(59,.maskControl),"shift":(56,.maskShift),"shift_l":(56,.maskShift),"alt":(58,.maskAlternate),"alt_l":(58,.maskAlternate),"option":(58,.maskAlternate)]
        var flags = CGEventFlags()
        defer { releaseInput() }
        for token in tokens {
            try validate(window)
            if let (code, flag) = modifiers[token] { flags.insert(flag); let e = CGEvent(keyboardEventSource: eventSource, virtualKey: code, keyDown: true); e?.flags = flags; heldKeys.append(code); try post(e) }
            else {
                guard let code = map[token] else { throw ToolFailure("invalid_arguments", "Unsupported key; use type_text for ordinary text") }
                let e = CGEvent(keyboardEventSource: eventSource, virtualKey: code, keyDown: true); e?.flags = flags; heldKeys.append(code); try post(e); try pause(0.025)
            }
        }
    }
    func observe(_ window: MacWindow, _ p: Object) throws -> Object {
        _ = try secureFocus(window)
        let root = try axWindow(window)
        var retained = [AXUIElement](), rows = [Object](), tree = [String]()
        let cap = min(2000, max(1, p["maxElements"] as? Int ?? 260)), maxDepth = min(40, max(1, p["max_depth"] as? Int ?? 25))
        func visit(_ el: AXUIElement, _ depth: Int) throws {
            try check(); guard rows.count < cap, depth <= maxDepth else { return }
            let index = rows.count, rawRole = ax(el, kAXRoleAttribute) as? String ?? "AXUnknown"
            let subrole = ax(el, kAXSubroleAttribute) as? String ?? ""
            let secure = subrole == kAXSecureTextFieldSubrole || subrole.lowercased().contains("secure")
            let roles = ["AXTextField":"Edit","AXTextArea":"Edit","AXSearchField":"Edit","AXWebArea":"Document","AXButton":"Button","AXCheckBox":"CheckBox","AXComboBox":"ComboBox","AXPopUpButton":"ComboBox","AXStaticText":"Text","AXGroup":"Group","AXWindow":"Window"]
            let name = (ax(el, kAXTitleAttribute) as? String).flatMap { $0.isEmpty ? nil : $0 } ?? ax(el, kAXDescriptionAttribute) as? String ?? ""
            let r = axRect(el) ?? .zero, role = roles[rawRole] ?? String(rawRole.dropFirst(2))
            var row: Object = ["index":index,"role":role,"nativeRole":rawRole,"name":secure ? "Secure field (manual user input)" : String(name.prefix(1000)),"depth":depth,"focused":ax(el,kAXFocusedAttribute) as? Bool ?? false,"enabled":ax(el,kAXEnabledAttribute) as? Bool ?? true,"isPassword":secure,"x":r.minX,"y":r.minY,"width":r.width,"height":r.height]
            if !secure, let value = ax(el,kAXValueAttribute) as? String { row["value"] = String(value.prefix(2000)) }
            var actions: CFArray?; AXUIElementCopyActionNames(el,&actions); row["actions"] = actions as? [String] ?? []
            retained.append(el); rows.append(row); tree.append(String(repeating:"  ",count:depth)+"[\(index)] \(role) \(row["name"] ?? "")")
            if !secure { for child in ax(el,kAXChildrenAttribute) as? [AXUIElement] ?? [] { if rows.count >= cap { break }; try visit(child,depth+1) } }
        }
        if p["include_text"] as? Bool == true { try visit(root,0) }
        var shots = [Object](); let screenshotID = UUID().uuidString
        if p["include_screenshot"] as? Bool == true {
            guard CGPreflightScreenCaptureAccess() else { throw ToolFailure("MAC_PERMISSIONS_REQUIRED", "Screen Recording permission is required; no screenshot was captured") }
            if p["region"] != nil { throw ToolFailure("unsupported_operation", "macOS preview does not yet support cropped regions") }
            let sem = DispatchSemaphore(value:0)
            var outcome: Result<CGImage,Error>?
            Task {
                do {
                    let content = try await SCShareableContent.excludingDesktopWindows(true,onScreenWindowsOnly:true)
                    guard let selected = content.windows.first(where: { $0.windowID == window.id && $0.owningApplication?.processID == window.pid }) else { throw ToolFailure("WINDOW_CHANGED", "Capture window no longer exists") }
                    let filter = SCContentFilter(desktopIndependentWindow:selected), config = SCStreamConfiguration()
                    config.width = Int(window.bounds.width); config.height = Int(window.bounds.height); config.showsCursor = false; config.ignoreShadowsSingleWindow = true
                    let image = try await SCScreenshotManager.captureImage(contentFilter:filter,configuration:config)
                    outcome = .success(image)
                } catch { outcome = .failure(error) }
                sem.signal()
            }
            while sem.wait(timeout:.now()+0.02) == .timedOut { try check() }
            let image = try outcome!.get(), rep = NSBitmapImageRep(cgImage:image)
            guard let data = rep.representation(using:.png,properties:[:]) else { throw ToolFailure("capture_failed","PNG encoding failed") }
            shots = [["id":screenshotID,"mediaType":"image/png","base64":data.base64EncodedString(),"width":image.width,"height":image.height,"originX":window.bounds.minX,"originY":window.bounds.minY]]
        }
        guard let after = windows().first(where:{$0.id==window.id}), sameWindow(window,after) else { throw ToolFailure("WINDOW_CHANGED","Window changed during observation") }
        snapshots[window.id] = Snapshot(window:window,at:Date(),ttl:min(120,max(1,(p["ttlMs"] as? Double ?? 120000)/1000)),elements:retained,summaries:rows,screenshotID:screenshotID)
        return ["window":window.object,"clientBounds":rectObject(window.bounds),"dpiScale":1,"accessibility":p["include_text"] as? Bool == true ? ["elements":rows,"tree":tree.joined(separator:"\n"),"truncated":rows.count >= cap] : NSNull(),"screenshots":shots]
    }

    func dispatch(_ method: String, _ p: Object) throws -> Object {
        deadline = Date().addingTimeInterval(min(180,max(0.1,(p["__budgetMs"] as? Double ?? 20000)/1000)))
        cancelFile = p["__cancelFile"] as? String ?? ""
        try check()
        switch method {
        case "hello": return ["protocolVersion":3,"name":"dsh-computer-use","platform":"macos","capabilities":["window2","accessibility_tree","relative_coords","hold_ms","app_icons","window_geometry_guard","turn_interrupt","app_approval","screenshot_ids","screencapturekit"],"experimental":true]
        case "ping", "get_system_status": return ["ok":true,"platform":"macos","version":ProcessInfo.processInfo.operatingSystemVersionString,"permissions":permissions(),"experimental":true]
        case "configure": requireApproval = p["requireAppApproval"] as? Bool ?? true; maxClickHold = min(5000,max(0,p["maxClickHoldMs"] as? Int ?? 5000)); return ["configured":true]
        case "approve_app": guard let app = p["app"] as? String else { throw ToolFailure("invalid_arguments","App identity required") }; approvals.insert(app.lowercased()); return ["approved":app]
        case "revoke_app": approvals.remove((p["app"] as? String ?? "").lowercased()); snapshots.removeAll(); return ["revoked":true]
        case "invalidate_state": snapshots.removeAll(); return ["invalidated":true]
        case "restore_cursor": releaseInput(); return ["restored":true]
        case "end_turn", "overlay_hide", "close": releaseInput(); snapshots.removeAll(); onMain { overlay.hide() }; return ["closed":true]
        case "overlay_show":
            onMain { monitor.install() }
            guard monitor.isHealthy else { throw ToolFailure("MAC_PERMISSIONS_REQUIRED","Input Monitoring permission and a functioning Escape listener are required before computer use") }
            onMain { overlay.show(ttl:(p["ttlMs"] as? Double ?? 15000)/1000) }; return ["visible":true]
        case "list_windows": let rows = windows().map(\.object); return ["windows":rows,"count":rows.count]
        case "list_apps":
            let groups = Dictionary(grouping:windows(),by:{$0.identity})
            let rows: [Object] = groups.values.compactMap { owned in guard let first = owned.first else { return nil }; var app = first.object["app"] as! Object; app["windows"] = owned.map(\.object); app["isRunning"] = true; return app }
            return ["apps":rows,"count":rows.count]
        case "get_app_icons":
            var icons = [String:String]()
            for file in (p["paths"] as? [String] ?? []).prefix(256) where file.hasSuffix(".app") {
                if let data = onMain({ NSWorkspace.shared.icon(forFile:file).tiffRepresentation }), let bitmap = NSBitmapImageRep(data:data), let png = bitmap.representation(using:.png,properties:[:]) { icons[file] = "data:image/png;base64,"+png.base64EncodedString() }
            }; return ["icons":icons]
        case "launch_app":
            guard let name = p["app"] as? String, name.hasPrefix("/"), name.hasSuffix(".app"), MacRules.appAllowed(name), let bundle = Bundle(path:name), let id = bundle.bundleIdentifier, MacRules.appAllowed(id), (p["args"] as? [String] ?? []).isEmpty else { throw ToolFailure("hard_denied","Launch only an installed .app bundle without command-line arguments; then use visible input") }
            try check(true)
            let sem = DispatchSemaphore(value:0); var launchError: Error?
            onMain { let configuration = NSWorkspace.OpenConfiguration(); configuration.activates = true; NSWorkspace.shared.openApplication(at:URL(fileURLWithPath:name),configuration:configuration) { _,error in launchError=error;sem.signal() } }
            while sem.wait(timeout:.now()+0.02) == .timedOut { try check() }; if let launchError { throw launchError }; return ["launched":true,"app":name]
        case "start_audio_recording", "stop_audio_recording", "perform_secondary_action", "set_value": throw ToolFailure("unsupported_operation","This operation is not available in the macOS preview; use visible mouse and keyboard input")
        default: break
        }
        let window = try resolve(p)
        if method == "get_window" { return ["window":window.object] }
        if method == "get_window_state" { return try observe(window,p) }
        if method == "show_window" { throw ToolFailure("unsupported_operation","Showing a Mac window without activation is not implemented; use activate_window for an explicitly foreground action") }
        if method == "mouse_move" && p["useSystemPointer"] as? Bool != true {
            let target = try point(p,window)
            return ["dispatched":false,"systemPointerMoved":false,"x":target.x,"y":target.y]
        }
        monitor.resetInterruption(); try activate(window)
        if method == "activate_window" { return ["activated":true,"window":window.object] }
        _ = try fresh(window)
        defer { releaseInput() }
        switch method {
        case "click", "mouse_move", "scroll":
            if !(p["modifiers"] as? [String] ?? []).isEmpty { throw ToolFailure("unsupported_operation","Modifier clicks are not available in the macOS preview") }
            let target = try point(p,window); try move(target,window:window); try validate(window)
            if method == "mouse_move" { return ["moved":true,"dispatched":true,"systemPointerMoved":true,"x":target.x,"y":target.y] }
            if method == "scroll" {
                let sy = p["scrollY"] as? Double ?? 0, sx = p["scrollX"] as? Double ?? 0
                guard sy.isFinite, sx.isFinite, abs(sy)<=100, abs(sx)<=100 else { throw ToolFailure("invalid_arguments","Scroll must be bounded") }
                try post(CGEvent(scrollWheelEvent2Source:eventSource,units:.line,wheelCount:2,wheel1:Int32(-sy*3),wheel2:Int32(-sx*3),wheel3:0))
            } else {
                let button: CGMouseButton = p["mouse_button"] as? String == "right" ? .right : p["mouse_button"] as? String == "middle" ? .center : .left
                let down: CGEventType = button == .left ? .leftMouseDown : button == .right ? .rightMouseDown : .otherMouseDown
                let up: CGEventType = button == .left ? .leftMouseUp : button == .right ? .rightMouseUp : .otherMouseUp
                let hold = p["holdMs"] as? Int ?? 35, count = p["click_count"] as? Int ?? 1
                guard hold>=0,hold<=maxClickHold,(1...3).contains(count) else { throw ToolFailure("invalid_arguments","Click duration or count is out of range") }
                for i in 1...count {
                    try validate(window); _ = try boundedPoint(target,window)
                    let e = CGEvent(mouseEventSource:eventSource,mouseType:down,mouseCursorPosition:target,mouseButton:button);e?.setIntegerValueField(.mouseEventClickState,value:Int64(i));heldMouse=(button,target);try post(e);try pause(Double(hold)/1000)
                    let end = CGEvent(mouseEventSource:eventSource,mouseType:up,mouseCursorPosition:target,mouseButton:button);end?.setIntegerValueField(.mouseEventClickState,value:Int64(i));try post(end);heldMouse=nil;try pause(0.04)
                }
            }
        case "press_key": try key(p["key"] as? String ?? "",window:window)
        case "type_text":
            guard let text = p["text"] as? String, text.utf16.count<=10000 else { throw ToolFailure("invalid_arguments","Text must be at most 10,000 UTF-16 units") }
            for character in text {
                try validate(window)
                guard let focus = try secureFocus(window), ["AXTextField","AXTextArea","AXSearchField","AXComboBox"].contains(ax(focus,kAXRoleAttribute) as? String ?? "") else { throw ToolFailure("FOCUS_NOT_VERIFIED","An ordinary text field must have focus before typing") }
                let units = Array(String(character).utf16), down = CGEvent(keyboardEventSource:eventSource,virtualKey:0,keyDown:true), up = CGEvent(keyboardEventSource:eventSource,virtualKey:0,keyDown:false)
                units.withUnsafeBufferPointer { ptr in down?.keyboardSetUnicodeString(stringLength:units.count,unicodeString:ptr.baseAddress!);up?.keyboardSetUnicodeString(stringLength:units.count,unicodeString:ptr.baseAddress!) }
                heldKeys.append(0);try post(down);try post(up);heldKeys.removeAll();try pause(0.009)
            }
        case "drag":
            if !(p["modifiers"] as? [String] ?? []).isEmpty { throw ToolFailure("unsupported_operation","Modifier drags are not available in the macOS preview") }
            let start = try point(p,window,x:"from_x",y:"from_y"), end = try point(p,window,x:"to_x",y:"to_y")
            try move(start,window:window);heldMouse=(.left,start);try post(CGEvent(mouseEventSource:eventSource,mouseType:.leftMouseDown,mouseCursorPosition:start,mouseButton:.left));try move(end,window:window,dragging:true)
        default: throw ToolFailure("unknown_method","Unknown macOS operation: "+method)
        }
        return ["dispatched":true,"inputMode":"visible-desktop"]
    }
}
