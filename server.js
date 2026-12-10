const express = require("express");
const app = express();
const PORT = 8080;

app.use(express.static(__dirname, {
  extensions: ["html"],
  index: "index.html"
}));

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Running at http://127.0.0.1:${PORT}`);
});
