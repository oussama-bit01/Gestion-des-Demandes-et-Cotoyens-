import app from "./app";


import { PORT } from "./services/config";

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});