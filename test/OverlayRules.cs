using System;
public static class OverlayRulesTest
{
    public static int Main()
    {
        if (!OverlayRules.IsPhysicalEscape(0x1B, 0)) throw new Exception("Physical Escape must cancel");
        if (OverlayRules.IsPhysicalEscape(0x1B, 0x10)) throw new Exception("Injected Escape must reach the app");
        if (OverlayRules.IsPhysicalEscape(0x41, 0)) throw new Exception("Other keys must pass through");
        DateTime old = DateTime.UtcNow;
        DateTime renewed = old.AddSeconds(15);
        if (OverlayRules.LeaseDeadline(renewed.Ticks.ToString(), old) != renewed) throw new Exception("Lease did not renew");
        foreach (string bad in new string[] { "", "partial", "-1", "9223372036854775807" })
            if (OverlayRules.LeaseDeadline(bad, old) != old) throw new Exception("Invalid lease replaced deadline");
        if (LaunchRules.Argument(@"C:\\CODEX") != @"C:\CODEX") throw new Exception("Repeated separators were not normalized");
        if (LaunchRules.Argument("C:/CODEX") != @"C:\CODEX") throw new Exception("Folder path was not normalized");
        if (LaunchRules.Argument(@"C:\Program Files\") != "\"C:\\Program Files\"") throw new Exception("Folder trailing separator was not normalized");
        if (LaunchRules.Argument("C:\\") != "C:\\") throw new Exception("Drive root was changed");
        if (LaunchRules.Argument("--example=some path\\") != "\"--example=some path\\\\\"") throw new Exception("Non-path trailing backslash was not escaped");
        if (LaunchRules.Argument("https://example.test/") != "https://example.test/") throw new Exception("URL argument changed");
        string lease = System.IO.Path.Combine(System.IO.Path.GetTempPath(), "dsh-lease-audit-" + Guid.NewGuid().ToString("N"));
        NativeFiles.WriteText(lease, renewed.Ticks.ToString());
        Exception failure = null; bool done = false;
        System.Threading.Thread reader = new System.Threading.Thread(delegate() {
            try { while (!System.Threading.Volatile.Read(ref done)) { long ticks; if (!long.TryParse(NativeFiles.ReadText(lease), out ticks) || ticks < renewed.Ticks) throw new Exception("Partial lease read"); } }
            catch (Exception e) { failure = e; }
        });
        reader.Start();
        try { for (int i = 0; i < 500; i++) NativeFiles.WriteText(lease, (renewed.Ticks + i).ToString()); }
        finally { System.Threading.Volatile.Write(ref done, true); reader.Join(); System.IO.File.Delete(lease); }
        if (failure != null) throw failure;
        Console.WriteLine("PASS: physical/injected Escape rules, lease deadlines, 500 concurrent lease writes, Windows folder argument quoting");
        return 0;
    }
}
