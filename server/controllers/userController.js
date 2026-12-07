import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "config";
import User from "../models/User.js";
import crypto from "crypto";
import { Resend } from "resend";

// POST /api/users/signup
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Vérifier si email existe déjà
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "Email déjà utilisé." });
    }

    // Hacher le mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Créer l'utilisateur (par défaut rôle = "user")
    user = new User({
      name,
      email,
      password: hashedPassword,
      role: "user", // ← AJOUTÉ : rôle par défaut
    });
    await user.save();

    // Générer le token JWT (avec le rôle)
    const token = jwt.sign(
      { userId: user._id, role: user.role }, // ← AJOUTÉ : rôle dans le token
      config.get("jwtSecret"),
      { expiresIn: "7d" },
    );

    res.status(201).json({
      message: "Compte créé avec succès !",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role, // ← AJOUTÉ : rôle dans la réponse
      },
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// POST /api/users/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Vérifier si l'utilisateur existe
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ message: "Email ou mot de passe incorrect." });
    }

    // Comparer les mots de passe
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Email ou mot de passe incorrect." });
    }

    // Générer le token JWT (avec le rôle)
    const token = jwt.sign(
      { userId: user._id, role: user.role }, // ← AJOUTÉ : rôle dans le token
      config.get("jwtSecret"),
      { expiresIn: "7d" },
    );

    res.json({
      message: "Connexion réussie !",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role, // ← AJOUTÉ : rôle dans la réponse
      },
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// GET /api/users/profile  (route protégée)
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// PUT /api/users/profile — modifier nom/email
export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    const existing = await User.findOne({ email });
    if (existing && existing._id.toString() !== req.userId) {
      return res
        .status(400)
        .json({ message: "Email déjà utilisé par un autre compte." });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { name, email },
      { new: true },
    ).select("-password");

    res.json({ message: "Profil mis à jour !", user });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// PUT /api/users/profile/password — changer mot de passe
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.userId);
    if (!user)
      return res.status(404).json({ message: "Utilisateur non trouvé." });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch)
      return res
        .status(400)
        .json({ message: "Mot de passe actuel incorrect." });

    if (newPassword.length < 6)
      return res.status(400).json({ message: "Minimum 6 caractères." });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: "Mot de passe changé avec succès !" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// GET /api/users/addresses — voir ses adresses
export const getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("addresses");
    if (!user)
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    res.json(user.addresses);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// POST /api/users/addresses — ajouter une adresse
export const addAddress = async (req, res) => {
  try {
    const { label, street, city } = req.body;
    if (!street || !city)
      return res.status(400).json({ message: "Rue et ville obligatoires." });

    const user = await User.findById(req.userId);
    if (!user)
      return res.status(404).json({ message: "Utilisateur non trouvé." });

    if (user.addresses.length >= 5)
      return res.status(400).json({ message: "Maximum 5 adresses." });

    user.addresses.push({ label, street, city });
    await user.save();

    res
      .status(201)
      .json({ message: "Adresse ajoutée !", addresses: user.addresses });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// DELETE /api/users/addresses/:id — supprimer une adresse
export const deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user)
      return res.status(404).json({ message: "Utilisateur non trouvé." });

    user.addresses = user.addresses.filter(
      (addr) => addr._id.toString() !== req.params.id,
    );
    await user.save();

    res.json({ message: "Adresse supprimée !", addresses: user.addresses });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
export const forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user)
      return res.status(404).json({ message: "Aucun compte avec cet email." });

    // Générer token
    const token = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = token;
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
    await user.save();

    // ✅ Resend
    const resetUrl = `http://localhost:5173/reset-password?token=${token}`;
    const resend = new Resend(config.get("RESEND_API_KEY"));

    await resend.emails.send({
      from: "Omnifood <onboarding@resend.dev>",
      to: user.email,
      subject: "Réinitialisation de votre mot de passe",
      html: `
        <div style="font-family:Arial;max-width:500px;margin:auto">
          <h2 style="color:#e67e22">🍽️ Omnifood</h2>
          <p>Bonjour <strong>${user.name}</strong>,</p>
          <p>Cliquez pour réinitialiser votre mot de passe :</p>
          <a href="${resetUrl}"
            style="display:inline-block;padding:12px 24px;background:#e67e22;
                   color:#fff;border-radius:9px;text-decoration:none;font-weight:bold">
            Réinitialiser mon mot de passe
          </a>
          <p style="color:#999;margin-top:16px">
            Expire dans <strong>15 minutes</strong>.
          </p>
          <p style="color:#999">
            Si vous n'avez pas fait cette demande, ignorez cet email.
          </p>
        </div>
      `,
    });

    res.json({ message: "Email envoyé ! Vérifiez votre boîte mail." });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// GET /api/users/favorites — voir ses favoris
export const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate("favorites");
    if (!user)
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    res.json(user.favorites);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// POST /api/users/favorites/:mealId — ajouter aux favoris
export const addFavorite = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user)
      return res.status(404).json({ message: "Utilisateur non trouvé." });

    // Vérifier si déjà en favori
    if (user.favorites.includes(req.params.mealId))
      return res.status(400).json({ message: "Déjà en favoris." });

    user.favorites.push(req.params.mealId);
    await user.save();
    res.json({ message: "Ajouté aux favoris !", favorites: user.favorites });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// DELETE /api/users/favorites/:mealId — retirer des favoris
export const removeFavorite = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user)
      return res.status(404).json({ message: "Utilisateur non trouvé." });

    user.favorites = user.favorites.filter(
      (id) => id.toString() !== req.params.mealId,
    );
    await user.save();
    res.json({ message: "Retiré des favoris !", favorites: user.favorites });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
