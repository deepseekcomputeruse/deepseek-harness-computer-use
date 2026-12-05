import Foundation

struct ToolFailure: Error {
    let code: String
    let message: String
    init(_ code: String, _ message: String) { self.code = code; self.message = message }
}

enum MacRules {
    static let injectedTag: Int64 = 0x4453484355
    static let borderDepth = 72
    static let bannerHeight = 72
    // Same ramp as native/OverlayVisuals.cs; the Mac panel uses logical points.
    static func borderColor(_ inward: Double, phase: Double = 1) -> (Double, Double, Double, Double) {
        guard inward >= 0 && inward < Double(borderDepth) else { return (0,0,0,0) }
        let t = inward / Double(borderDepth), light = pow(t,0.7)
        return ((8+112*light)/255,(76+132*light)/255,(174+81*light)/255,(0.92+0.08*phase)*pow(1-t,2.1))
    }
    // A private CGEventSource is used for every owned event. Neither our events
    // nor another process's posted events count as a physical Escape.
    static func physicalEscape(key: Int64, sourceState: Int64, sourcePID: Int64, tag: Int64) -> Bool {
        key == 53 && sourceState == 1 && sourcePID == 0 && tag != injectedTag
    }
    static let deniedIdentities = ["com.apple.terminal", "com.googlecode.iterm2", "com.apple.systempreferences", "com.apple.systemsettings", "com.apple.keychainaccess", "com.apple.passwords", "com.apple.securityagent", "com.apple.loginwindow", "com.apple.spotlight", "com.apple.automator", "com.apple.scripteditor", "com.apple.shortcuts", "com.mitchellh.ghostty", "dev.warp", "com.github.wez.wezterm", "net.kovidgoyal.kitty", "org.alacritty", "1password", "bitwarden", "keepass", "lastpass", "codex", "chatgpt", "deepseek harness", "deepseek-harness"]
    static func appAllowed(_ identity: String) -> Bool {
        !deniedIdentities.contains { identity.lowercased().contains($0) }
    }
    static func checkedKeys(_ chord: String) throws -> [String] {
        let tokens = chord.lowercased().split(separator: "+").map { $0.trimmingCharacters(in: .whitespaces) }
        let command = tokens.contains { ["command", "cmd", "meta", "meta_l", "super_l"].contains($0) }
        let ordinary = tokens.filter { !["command", "cmd", "meta", "meta_l", "super_l", "control", "ctrl", "control_l", "shift", "shift_l", "alt", "alt_l", "option"].contains($0) }
        guard !tokens.isEmpty, ordinary.count == 1 else { throw ToolFailure("invalid_arguments", "Use one key with optional modifiers") }
        if command {
            guard !tokens.contains(where: { ["alt", "alt_l", "option", "control", "ctrl", "control_l"].contains($0) }),
                  ["a", "c", "v", "x", "z", "y", "f", "g", "l", "t", "w", "r", "s", "plus", "minus", "0"].contains(ordinary[0]) else {
                throw ToolFailure("hard_denied", "System-wide Command shortcuts are blocked")
            }
        }
        if tokens.contains(where: { ["control", "ctrl", "control_l"].contains($0) }),
           !["a", "c", "v", "x", "z", "y", "f", "l", "t", "w", "r", "s"].contains(ordinary[0]) {
            throw ToolFailure("hard_denied", "System-wide Control shortcuts are blocked")
        }
        guard !tokens.contains(where: { ["fn", "power", "eject", "win", "windows", "caps_lock"].contains($0) }) else { throw ToolFailure("hard_denied", "System shortcut is blocked") }
        return tokens
    }
    static func validOrigin(_ value: String) -> Bool {
        value.range(of: "^chrome-extension://[a-p]{32}/$", options: .regularExpression) != nil
    }
}
