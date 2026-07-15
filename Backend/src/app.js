import express from "express";
import cors from "cors";
import routes from "./routes/index.js";
const app = express();

// app.use(cors({
//   origin: ["https://devhoper.vercel.app","https://www.devhoper.app","https://devhoper.app"],
//   credentials: true
// }));
app.use(cors({
  origin: ["http://localhost:5173", "https://devhoper.vercel.app","https://www.devhoper.app","https://devhoper.app"],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1",routes);
app.get("/ping",(req,res)=>{
  res.send("pong");
})

export default app;