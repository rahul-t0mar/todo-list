import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "",   // Add your database name here
  password: "",   // Add your database password here
  port: 5432,
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let items = [
  { id: 1, title: "Buy milk" },
  { id: 2, title: "Finish homework" },
];

app.get("/", async (req, resp) => {
  try{
      const items_list = await db.query("SELECT * from items ORDER BY id ASC");
      items = items_list.rows;


    resp.render("index.ejs", {
      listTitle: "Today",
      listItems: items,
    });
  } 
catch(err){
    console.log(err);
  }
});

app.post("/add", async (req, resp) => {
  const item = req.body.newItem;
  try{
    await db.query("INSERT INTO items (title) VALUES ($1)", [item]);
    resp.redirect("/");
}
catch(err){
  console.log(err);

  };

});

app.post("/edit", async (req, resp) => {
  const item_id = req.body.updatedItemId;
  const item = req.body.updatedItemTitle;
  items[item.id] = item;
  try{
    await db.query("UPDATE items SET title = ($1) WHERE id = $2", [item, item_id]);
    resp.redirect("/");
  }
  catch(err){
    console.log(err);
  }

});

app.post("/delete", async (req, resp) => {
  const item_id = req.body.deleteItemId;
  try{
    await db.query("DELETE FROM items where id = $1", [item_id]);
    resp.redirect("/");
  }
  catch(err){
    console.log(err);
  }

});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
