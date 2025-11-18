const http = require('http')
const express = require('express')
const app = express();
const path = require("path")
const userLoginSchema = require("./models/userModel")
const multer = require("multer");
const dotenv = require('dotenv');
const cors = require('cors');
const { dbConnection } = require('./config/seqlizeConnection')
const User = require('./models/sqlUserModel')
const userToken = require('./models/userToken');
const { userIdCreation } = require('./models/userIdCreation');
const { sequelize } = require('./config/seqlizeConnection')
const port = process.env.PORT || 2525;
const checkAuth = require('./middleware/checkAuth');
const { errorLogger } = require('./utlis/errorMiddleware');
const cluster = require('cluster');
const os = require('os')
const redis = require('redis');
const cpuLength = os.cpus().length
const server = http.createServer(app)
const io = require('socket.io')(server);
const session = require("express-session");
const passport = require("passport");

const redisClient = redis.createClient({
    socket: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: process.env.REDIS_PORT || '6379',
    },
})
redisClient.on('error', (err) => console.log('Redis Client Error', err));

(async () => {
    await redisClient.connect();
    console.log('Connected to Redis!');

    // // Example usage:
    // await client.set('mykey', 'myvalue');
    // const value = await client.get('mykey');
    // console.log('Value:', value);

    // await client.disconnect();
    // console.log('Disconnected from Redis.');
})();

app.use(session({
    secret: "your-secret-key",   // change this to a secure random string
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }    // set to true if using https
}));

app.use(passport.initialize());
app.use(passport.session());






// disk design kar de
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname); // custom file name
    }
});

// User.sync({ force: false })
// userIdCreation.sync({ force: true })
// userToken.sync()
//       or
// sequelize.sync()

var whitelist = ['http://localhost:3000', 'http://localhost:4200']
var corsOptions = {
    origin: function (origin, callback) {
        if (whitelist.indexOf(origin) !== -1 || !origin) {
            callback(null, true)
        } else {
            // callback(new Error('Not allowed by CORS'))
        }
    }
}



dotenv.config()
// accesss karo storage in multer
const upload = multer({ storage: storage });

const cookieParse = require('cookie-parser');
const { error } = require('console');
const { or } = require('sequelize');


// Without this, req.body would be undefined when you send JSON from client.
app.use(express.json());
app.use(cors(corsOptions));
// This is the format when you submit HTML <form> data.
app.use(express.urlencoded({ extended: true }))
// It’s built-in middleware in Express that serves static files (images, CSS, JavaScript, PDFs, etc.) from a directory
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParse())





app.set('view engine', 'ejs')


io.on('connection', client => {
    client.on('event', data => { console.log(data) });
})


app.get('/staticPage', (req, res) => {
    res.render("index")
})

app.post("/upload", upload.single("avatar"), (req, res) => {
    console.log(req.file);  // uploaded file details
    // console.log(req.body);  // text fields
    res.send("File uploaded!");
});


app.use('/api/dashbaord', checkAuth, require('./routing/dashbaordRoute'));
app.use('/api', require('./routing/loginRoute'))
// sql model code how i can insert value from in sqlDB
app.use('/sqlModelCheck', require('./routing/sqlQuerytest'))
app.post('/createuser', async function (req, res) {
    let user = await userLoginSchema.create({
        power_type: "kjasbck",
        name: "ashok",
        mana_power: 23,
        health: 89,
        gold: 79
    })

    res.send(user)
})

app.get('/error-logCheck', async (req, res, next) => {
    try {
        const dummyapiCALL = await fakeDatabaseCall();
        res.json({ data: result });
    } catch (err) {
        next(err)
        // throw Error();
    }
})
app.use(errorLogger)

app.get('/redis', async (req, res) => {

    // const getDate = await redisClient.get('data1',)
    // const getDate = await redisClient.del("data1")
    const getDate=null
    if (getDate) {
        return res.send({ "response": getDate })
    }
    // find db query 
    //  db response , set redis 
    const data = await redisClient.set('data1', 'My redis code is working properly2');
    const dataWithTime = await redisClient.set('userDetails', 'This isthe value with were i se timer for perticular date and time', { EX: 100 })
    // await redisClient.del('data1')
    res.send({ "data": data, "dateWithTimer": dataWithTime, "response": getDate })


})




if (cluster.isPrimary) {
    console.log(`port id is - ${process.pid} - ${cpuLength}  ////////////////////////`);

    for (let i = 0; i < cpuLength; i++) {
        // console.log(`fork ${process.pid} ???????????????????????????????`);
        cluster.fork();
    }

    cluster.on('exit', (worker, code, signal) => {
        console.log(`worker ${worker.process.pid} died`);
    });
} else {
    server.listen(port, () => {
        console.log('server is started', `${port}`)
        dbConnection()
    })
    console.log(`Worker ${process.pid} started`);
}




