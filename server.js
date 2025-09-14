// const express = require("express");
// const bodyParser = require("body-parser");
// const admin = require("firebase-admin");
// const app = express();
// const port = 3000;

// app.use(bodyParser.json());

// // 🔑 Importar la clave de servicio de Firebase (descargada desde Firebase Console)
// // const serviceAccount = require("./serviceAccountKey.json");

// // 🔑 Usar la clave de Firebase desde variable de entorno
// const serviceAccount = JSON.parse(process.env.SERVICE_ACCOUNT_KEY_JSON);

// // 🚀 Inicializar Firebase Admin SDK
// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount)
// });

// // ✅ Ruta de prueba (para verificar que el backend funciona)
// app.get("/", (req, res) => {
//   res.send("🚀 Backend funcionando correctamente!");
// });

// // ✅ Ruta para enviar notificación a un usuario
// app.post("/sendNotification", async (req, res) => {
//   try {
//     const { token, title, body } = req.body;

//     if (!token || !title || !body) {
//       return res.status(400).json({
//         success: false,
//         message: "Faltan parámetros: token, title, body son obligatorios"
//       });
//     }

//     const message = {
//       notification: { title, body },
//       token: token
//     };

//     const response = await admin.messaging().send(message);

//     res.json({ success: true, response });
//   } catch (error) {
//     console.error("❌ Error al enviar notificación:", error);
//     res.status(500).json({ success: false, error: error.message });
//   }
// });

// // 🚀 Iniciar servidor
// app.listen(port, () => {
//   console.log(`✅ Backend corriendo en http://localhost:${port}`);
// });


const express = require("express");
const bodyParser = require("body-parser");
const admin = require("firebase-admin");
const cors = require("cors");

const app = express();
const port = process.env.PORT || 3000;

// CORS habilitado para aceptar peticiones desde cualquier origen
// Puedes limitar el origen en producción si quieres
app.use(cors());

app.use(bodyParser.json());

// Variable de entorno con JSON de la clave de servicio Firebase
//  const serviceAccount = require("./serviceAccountKey.json");
const serviceAccount = JSON.parse(process.env.SERVICE_ACCOUNT_KEY_JSON);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Ruta para verificar que backend está andando
app.get("/", (req, res) => {
  res.send("🚀 Backend funcionando correctamente!");
});

// Ruta para enviar notificación
app.post("/sendNotification", async (req, res) => {
  try {
    const { token, notification, android, data } = req.body;

    if (!token || !notification || !notification.title || !notification.body) {
      return res.status(400).json({
        success: false,
        message: "Faltan parámetros: token y notification {title, body} son obligatorios"
      });
    }

    // Construcción del mensaje para FCM, prioridad alta y canal para Android heads-up
    const message = {
      token,
      notification,
      android: android || {
        priority: "high",
        notification: {
          channel_id: "default",
          sound: "default"
        }
      },
      data: data || {}
    };

    const response = await admin.messaging().send(message);
    res.json({ success: true, response });
  } catch (error) {
    console.error("❌ Error al enviar notificación:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(port, () => {
  console.log(`✅ Backend corriendo en http://localhost:${port}`);
});
