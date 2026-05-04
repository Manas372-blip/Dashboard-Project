const express = require("express");
const app = express();

app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// In-memory storage
let items = [];

// ENV variables
const PORT = process.env.PORT || 3000;
const APP_NAME = process.env.APP_NAME || "My Fullstack App";


// ================= API ROUTES =================

// GET items
app.get("/api/items", (req, res) => {
  res.json({ success: true, data: items });
});

// POST item
app.post("/api/items", (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Item must have a name",
    });
  }

  const newItem = { name };
  items.push(newItem);

  res.status(201).json({ success: true, data: newItem });
});


// ================= FRONTEND =================

app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${APP_NAME}</title>
      <style>
        body {
          font-family: Arial;
          text-align: center;
          padding: 20px;
        }
        input {
          padding: 8px;
          margin-right: 10px;
        }
        button {
          padding: 8px 12px;
          cursor: pointer;
        }
        .card {
          border: 1px solid #ccc;
          margin: 10px auto;
          padding: 10px;
          width: 200px;
          border-radius: 8px;
        }
        #status {
          margin: 10px;
          color: red;
        }
      </style>
    </head>
    <body>

      <h1>Welcome to ${APP_NAME}</h1>

      <input id="itemInput" placeholder="Enter item name" />
      <button onclick="addItem()">Add Item</button>

      <p id="status"></p>

      <h2>Items</h2>
      <div id="items"></div>

      <script>
        const API = "/api/items";

        function showLoading() {
          document.getElementById("status").innerText = "Loading...";
        }

        function showError(msg) {
          document.getElementById("status").innerText = msg;
        }

        function clearStatus() {
          document.getElementById("status").innerText = "";
        }

        async function fetchItems() {
          showLoading();
          try {
            const res = await fetch(API);
            const data = await res.json();

            const container = document.getElementById("items");
            container.innerHTML = "";

            data.data.forEach(item => {
              const div = document.createElement("div");
              div.className = "card";
              div.innerText = item.name;
              container.appendChild(div);
            });

            clearStatus();
          } catch (err) {
            showError("Failed to load items");
          }
        }

        async function addItem() {
          const input = document.getElementById("itemInput");
          const name = input.value;

          if (!name) {
            showError("Please enter a name");
            return;
          }

          try {
            await fetch(API, {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({ name })
            });

            input.value = "";
            fetchItems();
          } catch (err) {
            showError("Failed to add item");
          }
        }

        // Load items on page start
        fetchItems();
      </script>

    </body>
    </html>
  `);
});


// ================= START SERVER =================

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});