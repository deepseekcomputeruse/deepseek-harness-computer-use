import Foundation

// One fixed bootstrap request, no commands, requested paths, or desktop input.
// Native hosts receive the caller origin from Chrome, never from the JSON body.
func exactRead(_ count: Int) throws -> Data {
    var data = Data()
    while data.count < count {
        guard let part = try FileHandle.standardInput.read(upToCount: count - data.count), !part.isEmpty else { throw NSError(domain: "EOF", code: 1) }
        data.append(part)
    }
    return data
}
func pair() throws -> [String: Any] {
    guard CommandLine.arguments.count >= 2 else { throw NSError(domain: "origin", code: 1) }
    let origin = CommandLine.arguments[1]
    guard origin.range(of: "^chrome-extension://[a-p]{32}/$", options: .regularExpression) != nil else { throw NSError(domain: "origin", code: 1) }
    let executable = URL(fileURLWithPath: CommandLine.arguments[0]).resolvingSymlinksInPath()
    let configURL = executable.deletingLastPathComponent().appendingPathComponent("connector-config.json")
    let config = try JSONSerialization.jsonObject(with: Data(contentsOf: configURL)) as? [String: Any]
    guard let origins = config?["originKinds"] as? [String: String], let kind = origins[origin], ["chrome", "edge"].contains(kind), let file = config?["tokenFile"] as? String else { throw NSError(domain: "origin", code: 1) }
    let header = try exactRead(4)
    let count = header.enumerated().reduce(0) { $0 | (Int($1.element) << ($1.offset * 8)) }
    guard count >= 2 && count <= 16384 else { throw NSError(domain: "size", code: 1) }
    let request = try JSONSerialization.jsonObject(with: exactRead(count)) as? [String: Any]
    guard request?["action"] as? String == "pair", request?["kind"] as? String == kind else { throw NSError(domain: "request", code: 1) }
    let attrs = try FileManager.default.attributesOfItem(atPath: file)
    guard attrs[.type] as? FileAttributeType == .typeRegular, (attrs[.ownerAccountID] as? NSNumber)?.uint32Value == getuid(), ((attrs[.posixPermissions] as? NSNumber)?.intValue ?? 0) & 0o077 == 0 else { throw NSError(domain: "private-file", code: 1) }
    let token = try String(contentsOfFile: file, encoding: .utf8).trimmingCharacters(in: .whitespacesAndNewlines)
    guard token.range(of: "^[a-f0-9]{64}$", options: .regularExpression) != nil else { throw NSError(domain: "token", code: 1) }
    return ["connection": ["token": token, "kind": kind, "label": kind == "chrome" ? "Chrome profile" : "Edge profile"]]
}
let response: [String: Any]
do { response = try pair() } catch { response = ["ok": false, "error": "Connection is not available for this browser origin"] }
let bytes = try JSONSerialization.data(withJSONObject: response)
var length = UInt32(bytes.count).littleEndian
FileHandle.standardOutput.write(Data(bytes: &length, count: 4))
FileHandle.standardOutput.write(bytes)
