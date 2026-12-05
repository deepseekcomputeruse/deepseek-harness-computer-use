import Foundation
@main struct RulesTest {
    static func main() throws {
        precondition(MacRules.physicalEscape(key:53,sourceState:1,sourcePID:0,tag:0))
        for (state,pid,tag) in [(Int64(-1),Int64(42),MacRules.injectedTag),(0,42,0),(1,42,0),(1,0,MacRules.injectedTag)] {
            precondition(!MacRules.physicalEscape(key:53,sourceState:state,sourcePID:pid,tag:tag))
        }
        precondition(!MacRules.physicalEscape(key:0,sourceState:1,sourcePID:0,tag:0))
        for chord in ["Command+a","Command+Shift_L+t","Control_L+a","Return"] { _ = try MacRules.checkedKeys(chord) }
        for chord in ["Command+space","Command+Tab","Command+Option+Escape","Command+q","Fn+a","Control_L+Up","Control_L+space"] {
            do { _ = try MacRules.checkedKeys(chord); fatalError("Unsafe chord accepted") } catch is ToolFailure { }
        }
        precondition(!MacRules.appAllowed("com.apple.Terminal"));precondition(!MacRules.appAllowed("com.apple.systempreferences"));precondition(MacRules.appAllowed("com.google.Chrome"))
        precondition(MacRules.validOrigin("chrome-extension://"+String(repeating:"a",count:32)+"/"));precondition(!MacRules.validOrigin("chrome-extension://*/"))
        print("Mac native safety rules passed; this does not validate a physical key or desktop input")
    }
}
