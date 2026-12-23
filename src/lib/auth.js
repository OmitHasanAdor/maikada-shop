import { betterAuth } from "better-auth";
// import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";

const client = new MongoClient(process.env.MONGO_DB_URI);
const db = client.db("maikada-db");

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: [
    "https://www.maikada.shop",
    "https://maikada.shop",
    "http://localhost:3000",
  ],
  database: mongodbAdapter(db, {
    client,
  }),

  accountLinking: {
    enabled: true,
    trustedProviders: ["google"],
  },

  emailAndPassword: {
    enabled: true,
  },

  // socialProviders: {
  //   google: {
  //     clientId: process.env.GOOGLE_CLIENT_ID,
  //     clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  //   },
  // },

  // ✅ Role field add kora hocche
 user: {
  additionalFields: {
    role: {
      type: "string",
      required: false,
      defaultValue: "buyer",
      input: false,
    },
    phone: {
      type: "string",
      required: false,
      input: true,
    },
  },
},

//   session: {
//     cookieCache: {
//       enabled: true,
//       strategy: "jwt",
//       maxAge: 7 * 24 * 60 * 60,
//     },
//   },
//   plugins: [jwt()],
});