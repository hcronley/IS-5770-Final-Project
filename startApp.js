const postgres = require("./app-data-source");

// Only start listening once the database connection is ready
async function runServer(app, PORT = 3000) {
  await postgres.initialize();
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

module.exports = { runServer };
