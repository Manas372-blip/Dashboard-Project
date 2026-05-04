const express = require("express");
const app = express();

app.use(express.json());

app.use((req, res, next) => {
  console.log(req.method + " " + req.url);
  next();
});

let items = [];

const PORT = process.env.PORT || 3000;
const APP_NAME = process.env.APP_NAME || "Dashboard Project";

app.get("/api/items", (req, res) => {
  res.json({ success: true, data: items });
});

app.post("/api/items", (req, res) => {
  const name = req.body.name;

  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Item must have a name"
    });
  }

  const newItem = { name };
  items.push(newItem);

  res.status(201).json({ success: true, data: newItem });
});

app.get("/", (req, res) => {
  res.send(`
    <html>
      <head>
        <title>${APP_NAME}</title>
      </head>
      <body>
        <h1>Welcome to ${APP_NAME}</h1>

        <input id="itemInput" placeholder="Enter item name" />
        <button onclick="addItem()">Add</button>

        <p id="status"></p>
        <div id="items"></div>

        <script>
          const API = "/api/items";

          function showError(msg) {
            document.getElementById("status").innerText = msg;
          }

          async function fetchItems() {
            try {
              const res = await fetch(API);
              const data = await res.json();

              const container = document.getElementById("items");
              container.innerHTML = "";

              data.data.forEach(item => {
                const div = document.createElement("div");
                div.innerText = item.name;
                container.appendChild(div);
              });

            } catch (err) {
              showError("Error loading items");
            }
          }

          async function addItem() {
            const input = document.getElementById("itemInput");
            const name = input.value;

            if (!name) {
              showError("Enter a name");
              return;
            }

            await fetch(API, {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({ name })
            });

            input.value = "";
            fetchItems();
          }

          fetchItems();
        </script>
      </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
