const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const { type } = require('os');

const app = express();
const PORT = process.env.PORT || 3001;

//Middleware
app.use(express.json());
app.use(cors());

//Conexion a Mongo

const mongoURI = 'mongodb+srv://fcorrales_db_user:Nando123456@cluster0.bfkggba.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
mongoose.connect(mongoURI)
    .then(()=> console.log('Conectado a MongoDB Atlas'))
    .catch(err => console.error('Error de conexion a MongoDB',err));

// Esquema y el modelo de usuario

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true},
    password: { type: String, required: true}
});

const User = mongoose.model('User', userSchema);

//Rutas API
//Ruta Registro del usuario

app.post('/register', async (req,res)=>{
    try {
        const {email, password} = req.body;
        if (!email || !password){
            return res.status(400).json({message:'Email y contrasenna son requeridos'});
        
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt);

        const newUser = new User({email, password: hashedPassword});
        await newUser.save();

        res.status(201).json({message: 'Usuario registrado correctamente'});
    } catch (error) {
        console.error(error);
        res.status(500).json({message: 'Error al crear el usuario', error: error.message});
    }
});

// Ruta de login del usuario

app.post('/login', async (req,res)=>{
    try {
        const {email, password} = req.body;
        if (!email || !password){
            return res.status(400).json({message:'Email y contrasenna son requeridos'});
        
        }
        const user = await User.findOne({email});
        if (!user){
            return res.status(400).json({message:'Credenciales invalidas, usuario no existe'});
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({message:'Credenciales invalidas'});
        }
        res.status(200).json({message:'Inicio de sesion exitoso'});



    } catch (error) {
        res.status(500).json({message: 'Error en el inicio de sesion', error: error.message});
    }
});
//Iniciar el servidor

app.listen(PORT,()=>{
    console.log(`Servidor escuchando  en http://localhost:${PORT}`);
});



