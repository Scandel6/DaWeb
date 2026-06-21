const express = require("express");
const jwt = require("jsonwebtoken"); 
const cors = require("cors");
const cookieParser = require("cookie-parser"); // Muy recomendado para leer req.cookies
const app = express();