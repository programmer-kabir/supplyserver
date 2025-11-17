const express = require("express");
const app = express();
const port = 3000;
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.ua4tkqo.mongodb.net/?appName=Cluster0`;

// Middleware
app.use(cors());
app.use(express.json());



const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
async function run() {
  try {
    await client.connect();

    const divisionsCollection = client
      .db("Application_From")
      .collection("divisions");
    const districtsCollection = client
      .db("Application_From")
      .collection("districts");
    const upzilasCollection = client
      .db("Application_From")
      .collection("upzilas");

    const applicationFromCollection = client
      .db("Application_From")
      .collection("applicationFrom");
    const usersCollection = client.db("Application_From").collection("users");

app.post("/new_application", async (req, res) => {
  try {
    const data = req.body;

    // শেষ যেই ডকুমেন্টে application_no আছে, সেটাকে বের করি
    const lastApplication = await applicationFromCollection.findOne(
      { application_no: { $exists: true } },   // শুধু যেগুলাতে application_no আছে
      { sort: { application_no: -1 } }         // বড় থেকে ছোট (DESC)
    );

    let newNo = 151; // default শুরু নাম্বার

    // যদি আগে কোনো application_no থাকে, তাহলে তার +1 করবো
    if (lastApplication && typeof lastApplication.application_no === "number") {
      newNo = lastApplication.application_no + 1;
    }

    // নতুন application_no সেট করে দিচ্ছি
    data.application_no = newNo;
console.log("Last application:", lastApplication);

    const result = await applicationFromCollection.insertOne(data);

    res.send({
      success: true,
      insertedId: result.insertedId,
      application_no: newNo,
    });
  } catch (error) {
    console.error("Error inserting application:", error);
    res.status(500).send({ success: false, message: "Server error" });
  }
});


// Application From edit
app.patch("/new_applications/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { action, reason } = req.body; // Accept/Reject + note

    console.log("ACTION ==> ", action, "REASON ==> ", reason);

    const filter = { _id: new ObjectId(id) };

    const updateDoc = {
      $set: {
        status: action,        
      },
    };
    if (typeof reason === "string") {
      updateDoc.$set.note = reason;
    }

    const result = await applicationFromCollection.updateOne(filter, updateDoc);

    res.send({
      success: true,
      modifiedCount: result.modifiedCount,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: "Something went wrong" });
  }
});



    // users
    app.get("/users", async (req, res) => {
      const result = await usersCollection.find().toArray();
      res.send(result);
    });

    app.get("/all_application", async (req, res) => {
      const result = await applicationFromCollection.find().toArray();
      res.send(result);
    });

    // division
    app.get("/divisions", async (req, res) => {
      const divisions = await divisionsCollection.find().toArray();
      res.send(divisions);
    });
    // Address
    app.get("/districts", async (req, res) => {
      const district = await districtsCollection.find().toArray();
      res.send(district);
    });
    // upzillah
    app.get("/upzilas", async (req, res) => {
      const upzilas = await upzilasCollection.find().toArray();
      res.send(upzilas);
    });
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
