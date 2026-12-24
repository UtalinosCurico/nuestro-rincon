/* Corre todas las pruebas a la vez. Si una falla, muestra lo que dijo y sale con error. */
const { execFile } = require("child_process"), path = require("path");
const PRUEBAS = ["api", "fusion", "nube", "casino"];
Promise.all(PRUEBAS.map((p) => new Promise((ok) => {
  execFile(process.execPath, [path.join(__dirname, p + ".js")], { maxBuffer: 1 << 24 }, (error, salida, errores) => {
    const texto = (salida + (error ? errores : "")).trim();
    console.log(error ? `✗ ${p}\n${texto}` : `✓ ${p}: ${texto.split("\n").pop()}`);
    ok(!error);
  });
}))).then((r) => process.exit(r.every(Boolean) ? 0 : 1));
