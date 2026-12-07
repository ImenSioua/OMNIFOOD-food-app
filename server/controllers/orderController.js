import Order from "../models/Order.js";
import Meal from "../models/Meal.js"; // ← AJOUT pour calculer prix

// ✅ Messages automatiques selon statut
const NOTIF_MESSAGES = {
  preparing: "👨‍🍳 Votre commande est en cours de préparation !",
  on_the_way: "🛵 Votre commande est en route !",
  delivered: "✅ Votre commande a été livrée ! Bon appétit !",
  cancelled: "❌ Votre commande a été annulée.",
};

// POST /api/orders — client passe une commande
export const createOrder = async (req, res) => {
  try {
    const { meals, totalPrice, deliveryAddress } = req.body;

    // ✅ Validation
    if (!meals || meals.length === 0) {
      return res.status(400).json({ message: "Panier vide" });
    }
    if (!deliveryAddress?.street) {
      return res.status(400).json({ message: "Adresse requise" });
    }

    // ✅ Optionnel: recalculer le total (plus sécurisé)
    let calculatedTotal = 0;
    for (const item of meals) {
      const meal = await Meal.findById(item.meal);
      if (!meal) {
        return res.status(400).json({ message: "Plat non trouvé" });
      }
      calculatedTotal += meal.price * item.quantity;
    }

    const order = new Order({
      user: req.userId,
      meals,
      totalPrice: calculatedTotal || totalPrice, // Utilise le calculé ou celui du front
      deliveryAddress,
    });

    await order.save();
    res.status(201).json({ message: "Commande créée !", order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders/my — client voit ses commandes
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId })
      .populate("meals.meal")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders — admin voit toutes les commandes
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("meals.meal")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
// PUT /api/orders/:id — ✅ MODIFIÉ : ajoute notif automatique
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "pending",
      "preparing",
      "on_the_way",
      "delivered",
      "cancelled",
    ];

    if (!validStatuses.includes(status))
      return res.status(400).json({ message: "Statut invalide" });

    const order = await Order.findById(req.params.id);
    if (!order)
      return res.status(404).json({ message: "Commande non trouvée." });

    // ✅ Mettre à jour statut
    order.status = status;

    // ✅ Ajouter notif automatique si message défini
    if (NOTIF_MESSAGES[status]) {
      order.notifications.push({ message: NOTIF_MESSAGES[status] });
    }

    await order.save();
    res.json({ message: "Statut mis à jour !", order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// ✅ NOUVEAU — GET /api/orders/notifications — toutes les notifs du user
export const getNotifications = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId })
      .select("notifications status createdAt")
      .sort({ createdAt: -1 });

    // Aplatir toutes les notifs de toutes les commandes
    const notifications = orders
      .flatMap((order) =>
        order.notifications.map((n) => ({
          _id: n._id,
          message: n.message,
          read: n.read,
          createdAt: n.createdAt,
          orderId: order._id,
        })),
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// ✅ NOUVEAU — PUT /api/orders/notifications/read — marquer tout comme lu
export const markNotificationsRead = async (req, res) => {
  try {
    // ✅ Utilise updateMany avec $[elem] pour cibler uniquement les non-lus
    const result = await Order.updateMany(
      { user: req.userId, "notifications.read": false },
      { $set: { "notifications.$[elem].read": true } },
      { arrayFilters: [{ "elem.read": false }] },
    );
    console.log(`✅ Marked read: ${result.modifiedCount} orders updated`);
    res.json({ message: "Notifications lues", modified: result.modifiedCount });
  } catch (error) {
    console.error("markNotificationsRead error:", error);
    res.status(500).json({ message: error.message });
  }
};
