const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const authenticate = async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(400).json({
      status: false,
      message: "El correo y la contraseña son obligatorios.",
    });
  }

  try {
    const user = await db("users")
      .where({ email: email.trim() })
      .first();

    if (
      !user ||
      typeof user.password !== "string" ||
      !(await bcrypt.compare(password, user.password))
    ) {
      return res.status(401).json({
        status: false,
        message: "Correo o contraseña incorrectos.",
      });
    }

    if (user.id == null || user.type == null || user.state == null) {
      throw new Error("La tabla users requiere los campos id, type y state para autenticar");
    }

    if (Number(user.state) !== 1) {
      return res.status(403).json({
        status: false,
        message: "La cuenta se encuentra inactiva.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET no está configurado");
    }

    const userRed = user.email.split("@")[0];
    const name = [user.firstname, user.lastname].filter(Boolean).join(" ") || user.email;
    const token = jwt.sign(
      {
        name_user: name,
        id: user.id,
        userRed,
        rl: user.type,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    return res.status(200).json({
      status: true,
      cdt: user.id,
      rl: user.type,
      active: true,
      user: {
        id_user: user.id,
        userRed,
        name,
        role: user.type,
        state: Number(user.state),
        email: user.email,
      },
      access_token: token,
    });
  } catch (error) {
    console.error("Error en authenticate:", error);
    return res.status(500).json({
      status: false,
      message: "Error interno del servidor.",
    });
  }
};

module.exports = { authenticate };
