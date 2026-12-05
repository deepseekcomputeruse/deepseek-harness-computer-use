import AppKit

let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let desktop = Desktop()
let worker = DispatchQueue(label: "org.deepseekcomputeruse.requests")
// The main run loop owns AppKit and the Escape tap. The serial worker owns all
// input and releases held keys/buttons before exiting on any failure or EOF.
let timer = Timer.scheduledTimer(withTimeInterval: 0.04, repeats: true) { _ in
    if desktop.monitor.isStopped {
        desktop.overlay.hide()
        worker.async { desktop.releaseInput(); exit(130) }
    } else if desktop.overlay.expires < Date() { desktop.overlay.hide() }
}
RunLoop.main.add(timer, forMode: .common)
worker.async {
    while let line = readLine() {
        var id: Any = 0
        var response: Object
        do {
            guard let data = line.data(using:.utf8), let request = try JSONSerialization.jsonObject(with:data) as? Object, let method = request["method"] as? String else { throw ToolFailure("bad_request","Expected a JSON request") }
            id = request["id"] ?? 0
            let result = try desktop.dispatch(method,request["params"] as? Object ?? [:])
            response = ["id":id,"ok":true,"result":result]
            if method == "close" { let data = try JSONSerialization.data(withJSONObject:response);FileHandle.standardOutput.write(data);FileHandle.standardOutput.write(Data([10]));break }
        } catch {
            desktop.releaseInput(); desktop.snapshots.removeAll()
            let failure = error as? ToolFailure ?? ToolFailure("internal_error",String(describing:error))
            response = ["id":id,"ok":false,"error":["code":failure.code,"message":failure.message]]
        }
        if let data = try? JSONSerialization.data(withJSONObject:response) { FileHandle.standardOutput.write(data); FileHandle.standardOutput.write(Data([10])) }
        if desktop.monitor.isStopped { desktop.releaseInput();onMain { desktop.overlay.hide() };exit(130) }
    }
    desktop.releaseInput(); onMain { desktop.overlay.hide() }; exit(0)
}
app.run()
