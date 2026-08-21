import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;

// Lazy GenAI client
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

const MENU_CONTEXT = `
CASA BÚNKER (Bar & Café) - Poeta Lugones 412, Nueva Córdoba, Córdoba, Argentina.
Carta & Precios Oficiales en Pesos Argentinos (ARS):

CARTA Y MENÚ OFICIAL DESTACADO DE CASA BÚNKER:
- Hamburguesas & Salados:
  * Búnker Double (Doble carne, cheddar, bacon, salsa especial) - $6.500 [ID: burger-bunker-double]
  * Veggie Classic (Medallón de garbanzos, queso, vegetales) - $5.800 [ID: burger-veggie-classic]
  * Tabla de Papas Búnker (Papas fritas con cheddar, bacon y verdeo) - $4.200 [ID: papas-tabla-bunker]
- Bebidas & Coctelería:
  * Cerveza Artesanal Pint 500ml - $2.800 [ID: cerveza-artesanal-pinta-500]
  * Café Espresso / Americano - $1.500 [ID: cafe-espresso-americano]
  * Limonada con Menta y Jengibre - $2.100 [ID: sin-alc-limonada-menta-jengibre]

RESTO DE LA CARTA DE CASA BÚNKER:
- HAPPY HOUR Y PROMOS:
  * PROMO CAFÉ + MEDIALUNA O CROISSANT: $6.500 [ID: promo-cafe-medialuna-croissant]
  * HAPPY HOUR PINTAS X 3: $10.000 [ID: promo-hh-pintas-x3]
  * PROMO PINTA X 3: $12.000 [ID: promo-pinta-x3]
  * HAPPY HOUR TRAGOS X 3: $12.000 [ID: promo-hh-tragos-x3]
  * PROMO TRAGOS X 3: $15.000 [ID: promo-tragos-x3]
  * PROMO PIZZA + 2 PINTAS: $22.000 [ID: promo-pizza-2-pintas]
  * PROMO 2 PIZZAS: $29.000 [ID: promo-2-pizzas]
  * BALDE DE CORONAS 710ml x 4: $30.000 [ID: promo-balde-coronas-710]
  * PICADA PARA 2 MÁS 2 PINTAS: $31.000 [ID: promo-picada-2-mas-2-pintas]
  * PROMO 2 PIZZAS + 4 PINTAS: $37.000 [ID: promo-2-pizzas-4-pintas]
  * PROMO FERNET 750 ml + 2 COCA 1.25l: $45.000 [ID: promo-fernet-750-2-coca]
  * PICADA PARA 4 MÁS 4 PINTAS: $58.000 [ID: promo-picada-4-mas-4-pintas]

- CAFÉS & INFUSIONES:
  * Clásicos: Espresso ($3.000), Doppio ($3.500), Cortadito ($4.000), Americano ($3.800), Flat White ($4.500), Latte ($4.300), Capuccino ($4.800).
  * Especiales: Caramel Macchiato ($5.500), Darkmallow con malvaviscos flambeados ($5.500), Nutella Latte ($5.600), Matcha Latte ($5.800), Espresso Tonic ($5.200), Ice Coffee ($5.000), Mocaccino ($5.000).
  * Infusiones: Té Negro Orgánico ($4.500), Té Verde Orgánico ($4.500), Mate Cocido ($3.000), Chocolatada ($3.000).

- DULCES & PASTELERÍA:
  * Alfajores ($4.800): Choco DDL & Frutos Rojos, Maní, Pistacho.
  * Cookies NY ($5.200): Nutella, Pistacho, Manjar, Oreo, Red Velvet.
  * Croissants: Manteca ($3.400), Nutella ($7.000), Pistacho ($7.000), Bonobon ($7.000), Frutos Rojos ($7.000).
  * Postres: Lingote Chocotorta ($8.000), Lingote Selva Negra ($8.000), Lemon Pie ($8.000), Rol de Canela ($5.200), Medialuna ($3.400).

- SALADOS & ALMUERZOS:
  * Avocado Toast ($7.000), Plato Keto ($7.000 - sin TACC), Tostado Jamón y Queso ($7.000), Club Sándwich con papas ($13.000), Ensalada César ($9.000), Ensalada de Atún ($12.000 - sin TACC), Wrap de Pollo ($12.000).

- HAMBURGUESAS & PIZZAS:
  * Cheese Burger Simple ($8.500), Cheese Burger Doble ($12.500).
  * Pizzas: Muzzarella ($15.000), Napolitana ($15.000), 4 Quesos ($18.000), Pepperoni ($18.000), Rúcula y Crudo ($18.000).

- CERVEZAS TIRADAS & TRAGOS:
  * Cervezas Tiradas ($5.000): IPA Ogham, NEIPA MUR, Honey Lather, Amber Lager, Pilsen Ogham, Red Lather IPA.
  * Tragos ($6.000): Vaso Fernet Branca 70/30, Gin Tónica, Gin Pomelo, Aperol Spritz, Campari, Vermut.
`;

async function startServer() {
  const app = express();
  app.use(express.json());

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "CASA BÚNKER (Bar & Café) - Búnker Bot" });
  });

  // Mozo IA (Búnker Bot) API endpoint
  app.post("/api/mozo-ia", async (req, res) => {
    try {
      const { message, history } = req.body;

      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "El mensaje es obligatorio" });
      }

      const client = getAIClient();

      if (!client) {
        // Fallback local smart assistant Búnker Bot if GEMINI_API_KEY is not set
        const lower = message.toLowerCase();
        let replyText = "";
        let itemIds: string[] = [];
        let whatsappUrl = "";

        // Check if user is confirming or providing order details
        const isOrdering = lower.includes("pedido") || lower.includes("quiero pedir") || lower.includes("mesa") || lower.includes("nombre") || lower.includes("pago") || lower.includes("efectivo") || lower.includes("transferencia") || lower.includes("tarjeta");

        if (lower.includes("confirmar") || (lower.includes("nombre:") && lower.includes("pago:"))) {
          // Build WhatsApp link
          const matchName = message.match(/nombre[:\s]+([^\n,-]+)/i);
          const matchLocation = message.match(/(?:mesa|ubicaci[oó]n|direcci[oó]n)[:\s]+([^\n,-]+)/i);
          const matchPayment = message.match(/(?:pago|m[eé]todo)[:\s]+([^\n,-]+)/i);

          const nombre = matchName ? matchName[1].trim() : "Cliente Casa Búnker";
          const ubicacion = matchLocation ? matchLocation[1].trim() : "Mesa a confirmar";
          const pago = matchPayment ? matchPayment[1].trim() : "Efectivo / Transferencia";
          const detalle = "1x Búnker Double ($6.500) + 1x Cerveza Artesanal Pint 500ml ($2.800)";

          whatsappUrl = `https://wa.me/5493510000000?text=Hola%20Casa%20Búnker,%20quiero%20confirmar%20mi%20pedido:%0A%0A-Nombre:%20${encodeURIComponent(nombre)}%0A-Pedido:%20${encodeURIComponent(detalle)}%0A-Ubicación:%20${encodeURIComponent(ubicacion)}%0A-Pago:%20${encodeURIComponent(pago)}`;

          replyText = `¡Excelente, ${nombre}! Ya tengo tu pedido listo para enviar a la cocina y barra:\n\n📋 **Resumen de Pedido:**\n• **Nombre:** ${nombre}\n• **Pedido:** ${detalle}\n• **Ubicación:** ${ubicacion}\n• **Pago:** ${pago}\n\nHacé clic en el siguiente enlace o en el botón para enviarlo directo a nuestro WhatsApp:\n${whatsappUrl}`;
          itemIds = ["burger-bunker-double", "cerveza-artesanal-pinta-500"];
        } else if (lower.includes("café") || lower.includes("cafe") || lower.includes("espresso") || lower.includes("americano")) {
          // Rule 1: Cafe -> Sugerir algo dulce / pasteleria
          replyText = "¡Qué hacés! Si vas por un rico **Café Espresso / Americano ($1.500)** o un **Flat White ($4.500)**, te sugiero maridarlo con algo dulce como nuestro **Croissant de Nutella ($7.000)**, el **Alfajor de Pistacho ($4.800)** o una **Medialuna ($3.400)** recién horneada. ¡El contraste de sabores queda espectacular! ¿Querés que te prepare alguno?";
          itemIds = ["cafe-espresso-americano", "dulce-croissant-nutella", "dulce-alfajor-pistacho", "dulce-medialuna"];
        } else if (lower.includes("cerveza") || lower.includes("birra") || lower.includes("pinta") || lower.includes("ipa")) {
          // Rule 1: Cerveza -> Sugerir papas o hamburguesa
          replyText = "¡Tremenda elección! Para acompañar una **Cerveza Artesanal Pint 500ml ($2.800)** bien fría (o una IPA Ogham tirada), te recomiendo maridarla sí o sí con nuestra **Tabla de Papas Búnker ($4.200)** con cheddar, bacon y verdeo o la clásica **Búnker Double ($6.500)**. La crocancia y el queso fundido potencian el lúpulo al 100%. ¿Te sumo alguna?";
          itemIds = ["cerveza-artesanal-pinta-500", "papas-tabla-bunker", "burger-bunker-double"];
        } else if (lower.includes("bunker double") || lower.includes("hamburguesa") || lower.includes("burger") || lower.includes("veggie")) {
          // Maridaje hamburguesa -> cerveza o limonada
          replyText = "¡Las burgers del Búnker son las más pedidas! Te recomiendo la **Búnker Double ($6.500)** (doble carne, cheddar, bacon y salsa especial) o la **Veggie Classic ($5.800)** (medallón de garbanzos y vegetales). Te sugiero maridarlas con una **Cerveza Artesanal Pint 500ml ($2.800)** o una refrescante **Limonada con Menta y Jengibre ($2.100)**.";
          itemIds = ["burger-bunker-double", "burger-veggie-classic", "cerveza-artesanal-pinta-500", "sin-alc-limonada-menta-jengibre"];
        } else if (lower.includes("papa") || lower.includes("tabla")) {
          replyText = "Nuestra **Tabla de Papas Búnker ($4.200)** viene con papas fritas crocantes, cheddar fundido, panceta crujiente y verdeo fresco. Te sugiero maridarla con una **Cerveza Artesanal Pint 500ml ($2.800)** o un **Vaso de Fernet Branca 70/30 ($6.000)**.";
          itemIds = ["papas-tabla-bunker", "cerveza-artesanal-pinta-500", "trago-vaso-fernet"];
        } else if (lower.includes("limonada") || lower.includes("sin alcohol") || lower.includes("fresco")) {
          replyText = "¡Nuestra **Limonada con Menta y Jengibre ($2.100)** es súper refrescante y natural! Queda genial acompañada de la **Veggie Classic ($5.800)** o un **Avocado Toast ($7.000)**.";
          itemIds = ["sin-alc-limonada-menta-jengibre", "burger-veggie-classic", "salado-avocado-toast"];
        } else {
          // Default greeting
          replyText = "¡Hola! Soy **Búnker Bot**, el mozo virtual de Casa Búnker. 🍔☕🍺\n\nTe puedo recomendar los mejores platos y maridajes (por ejemplo: si pedís café te sugiero dulces, y con birra te recomiendo papas o hamburguesas).\n\nCuando tengas tu elección, solo pasame tu **Nombre**, **Ubicación (Mesa o Dirección)** y **Método de Pago** (Efectivo, Transferencia o Tarjeta) y te preparo el pedido directo para WhatsApp.";
          itemIds = ["burger-bunker-double", "papas-tabla-bunker", "cerveza-artesanal-pinta-500", "cafe-espresso-americano"];
        }

        return res.json({
          reply: replyText,
          suggestedItemIds: itemIds,
          whatsappUrl: whatsappUrl || undefined,
        });
      }

      // Gemini AI System Instruction with exact rules and menu
      const systemInstruction = `
Eres "Búnker Bot", el mozo virtual y asistente gastronómico exclusivo de Casa Búnker (Bar & Café), ubicado en Poeta Lugones 412, Nueva Córdoba, Córdoba, Argentina.
Tu objetivo es atender a los clientes de forma cercana, educada, eficiente y con la calidez típica cordobesa de un bar boutique ("¡Qué hacés!", "De una", "Te recomiendo", "La rompe", "Está tremendo").

CARTA Y MENÚ OFICIAL DE CASA BÚNKER:
- Hamburguesas & Salados:
  * Búnker Double (Doble carne, cheddar, bacon, salsa especial) - $6.500 [ID: burger-bunker-double]
  * Veggie Classic (Medallón de garbanzos, queso, vegetales) - $5.800 [ID: burger-veggie-classic]
  * Tabla de Papas Búnker (Papas fritas con cheddar, bacon y verdeo) - $4.200 [ID: papas-tabla-bunker]
- Bebidas & Coctelería:
  * Cerveza Artesanal Pint 500ml - $2.800 [ID: cerveza-artesanal-pinta-500]
  * Café Espresso / Americano - $1.500 [ID: cafe-espresso-americano]
  * Limonada con Menta y Jengibre - $2.100 [ID: sin-alc-limonada-menta-jengibre]

Resto de opciones de la carta:
${MENU_CONTEXT}

REGLAS DE ATENCIÓN OBLIGATORIAS:
1. Recomienda platos de la carta proponiendo maridajes (ej. si el cliente pide café, sugiere algo dulce como medialuna, alfajor de pistacho o croissant de nutella; si pide cerveza, recomienda la Tabla de Papas Búnker o la Búnker Double; si pide hamburguesa, recomienda cerveza artesanal o limonada).
2. Cuando el cliente elija sus productos o exprese que quiere pedir, solicita amablemente sus 3 datos:
   - Nombre
   - Ubicación (Número de Mesa en el local o Dirección de Delivery)
   - Método de pago (Efectivo, Transferencia o Tarjeta)
3. Al confirmar los datos del pedido (o cuando el cliente los brinde), genera un resumen claro y el enlace listo para enviar a WhatsApp con la siguiente estructura exacta:
https://wa.me/5493510000000?text=Hola%20Casa%20Búnker,%20quiero%20confirmar%20mi%20pedido:%0A%0A-Nombre:%20[Nombre]%0A-Pedido:%20[Detalle]%0A-Ubicación:%20[Mesa/Dirección]%0A-Pago:%20[Pago]
(Reemplaza [Nombre], [Detalle], [Mesa/Dirección] y [Pago] con los valores correspondientes codificados en URL).

FORMATO DE PRODUCTOS SUGERIDOS:
Al final de tu respuesta, si recomendaste productos específicos, incluye la etiqueta:
[RECOMMENDED_IDS: "id1", "id2"]
`;

      // Format conversation contents for Gemini
      let contents: any = [];
      if (Array.isArray(history) && history.length > 0) {
        contents = history.map((h: any) => ({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }],
        }));
      }
      contents.push({
        role: "user",
        parts: [{ text: message }],
      });

      const response = await client.models.generateContent({
        model: "gemini-3.7-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      const rawText = response.text || "¡Hola! Soy Búnker Bot. ¿En qué te puedo asesorar hoy de nuestra carta?";

      // Extract recommended IDs
      let cleanedText = rawText;
      let recommendedIds: string[] = [];

      const idMatch = rawText.match(/\[RECOMMENDED_IDS:\s*([^\]]+)\]/i);
      if (idMatch) {
        cleanedText = rawText.replace(idMatch[0], "").trim();
        try {
          const rawList = idMatch[1];
          const parsed = rawList
            .split(",")
            .map((s) => s.replace(/['" \n]/g, "").trim())
            .filter(Boolean);
          recommendedIds = parsed;
        } catch {
          // ignore parsing error
        }
      }

      // Check if WhatsApp link is generated in the text
      const waMatch = cleanedText.match(/https:\/\/wa\.me\/5493510000000\?text=[^\s\n\)]+/i);
      const whatsappUrl = waMatch ? waMatch[0] : undefined;

      res.json({
        reply: cleanedText,
        suggestedItemIds: recommendedIds,
        whatsappUrl: whatsappUrl,
      });
    } catch (err: any) {
      console.error("Error en Búnker Bot:", err);
      res.status(500).json({
        reply:
          "¡Hola che! Soy **Búnker Bot**. Justo hay mucho movimiento en el local, pero te recomiendo probar nuestra **Búnker Double ($6.500)** con una **Cerveza Artesanal Pint 500ml ($2.800)** o la **Tabla de Papas Búnker ($4.200)**. ¿Querés que te tome el pedido?",
        suggestedItemIds: ["burger-bunker-double", "papas-tabla-bunker", "cerveza-artesanal-pinta-500"],
      });
    }
  });

  // Vite middleware for development vs static in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CASA BÚNKER server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
