using System;
using System.IO;
using System.Text;
using System.Threading;

// Shared by the helper and overlay; readers permit atomic replacement.
public static class NativeFiles
{
    public static string ReadText(string file)
    {
        for (int attempt = 0; ; attempt++)
        {
            try
            {
                using (FileStream stream = new FileStream(file, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete))
                using (StreamReader reader = new StreamReader(stream)) return reader.ReadToEnd();
            }
            catch (IOException) { if (attempt >= 5) throw; Thread.Sleep(2); }
        }
    }
    public static void WriteText(string file, string value)
    {
        string temporary = file + "." + Guid.NewGuid().ToString("N") + ".tmp";
        try
        {
            File.WriteAllText(temporary, value);
            for (int attempt = 0; ; attempt++)
            {
                try { if (File.Exists(file)) File.Replace(temporary, file, null); else File.Move(temporary, file); return; }
                catch (IOException) { if (attempt >= 5) throw; Thread.Sleep(5); }
            }
        }
        finally { try { if (File.Exists(temporary)) File.Delete(temporary); } catch { } }
    }
}

public static class LaunchRules
{
    public static string Normalize(string value)
    {
        if (value.Length >= 3 && char.IsLetter(value[0]) && value[1] == ':' && (value[2] == '\\' || value[2] == '/'))
        {
            string full = Path.GetFullPath(value);
            return full.Length > Path.GetPathRoot(full).Length ? full.TrimEnd('\\') : full;
        }
        return value;
    }
    public static string Argument(string value)
    {
        value = Normalize(value);
        if (value.Length > 0 && value.IndexOf(' ') < 0 && value.IndexOf('\t') < 0) return value;
        int trailing = 0;
        for (int i = value.Length - 1; i >= 0 && value[i] == '\\'; i--) trailing++;
        return "\"" + value + new string('\\', trailing) + "\"";
    }
}
