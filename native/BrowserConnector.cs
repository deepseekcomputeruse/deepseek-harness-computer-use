using System;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;
using System.Collections.Generic;
using System.Web.Script.Serialization;

// A deliberately tiny bootstrap protocol. It cannot execute commands, read a
// requested file, or perform computer input. Browser origin must be allowlisted.
class BrowserConnector {
    static readonly JavaScriptSerializer Json = new JavaScriptSerializer();
    static byte[] Read(Stream input, int size) {
        byte[] data = new byte[size]; int at = 0;
        while (at < size) { int n = input.Read(data, at, size-at); if(n == 0) throw new Exception(); at += n; }
        return data;
    }
    static void Main(string[] args) {
        object result;
        try {
            var file = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "connector-config.json");
            var config = Json.Deserialize<Dictionary<string,object>>(File.ReadAllText(file));
            var origins = (Dictionary<string,object>)config["originKinds"];
            string origin = args.Length > 0 ? args[0] : "";
            if (!origins.ContainsKey(origin)) throw new Exception();
            string kind = (string)origins[origin];
            if (kind != "chrome" && kind != "edge") throw new Exception();
            Stream input = Console.OpenStandardInput();
            int size = BitConverter.ToInt32(Read(input, 4), 0);
            if (size < 2 || size > 16384) throw new Exception();
            var request = Json.Deserialize<Dictionary<string,object>>(Encoding.UTF8.GetString(Read(input,size)));
            if (!request.ContainsKey("action") || (string)request["action"] != "pair" || (string)request["kind"] != kind) throw new Exception();
            string token = File.ReadAllText((string)config["tokenFile"]).Trim();
            if (!Regex.IsMatch(token,"^[a-f0-9]{64}$")) throw new Exception();
            result = new { connection = new { token = token, kind = kind, label = kind == "chrome" ? "Chrome profile" : "Edge profile" } };
        } catch { result = new { error = "Automatic connection unavailable. Use Set up browser in DeepSeek Harness." }; }
        byte[] bytes = Encoding.UTF8.GetBytes(Json.Serialize(result));
        Stream output = Console.OpenStandardOutput();
        output.Write(BitConverter.GetBytes(bytes.Length),0,4); output.Write(bytes,0,bytes.Length); output.Flush();
    }
}
