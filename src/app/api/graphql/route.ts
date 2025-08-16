import { startServerAndCreateNextHandler } from "@as-integrations/next";
import { ApolloServer } from "@apollo/server";
import { NextRequest } from "next/server";
import { gql } from "graphql-tag";
import { createUser, getAllUsers, loginUser, updatedUser, updateUserProfile } from "./resolver/user";
import { getUserFromCookies } from "@/lib/helper";
import { addProduct, createSale, getAllProducts, getProduct } from "./resolver/products";

const typeDefs = gql`
  type Query {
    loginUser(userCred: String! , password: String!) : Boolean ,
    currentUser: User ,
    getAllUsers: [User],
    getAllProducts: [Product],
    getProduct(productId: String!) : Product ,
  }
  type Mutation {

    createUser(
      name: String!
      username: String!
      email: String!
      password: String!
      avatar: String
      role: String!
    ): User ,

    updateUserRole(
        userId: String! ,
        role: String!
    ) : Boolean ,

    updateUserProfile(
        userId: String! ,
        name: String ,
        email: String ,
        username: String ,
        avatar: String 
    ) : Boolean ,

    addProduct(
      title: String! ,
      description: String! ,
      category: String! ,
      price: Float! ,
      stock: Int! ,
      imageUrl: String!
    ) : Product ,

    createSale(id:String! , quantity: Int!) : Boolean ,
  }

  type Product {
     id:          String        
     title:       String
     description: String
     price:       Float
     stock:       Int
     imageUrl:    String
     category:    String
     sales:       [Sale]
  }

  type User {
    id: String
    name: String
    username: String
    email: String
    avatar: String
    role: String
  }

  type Sale {
    id: String ,
    productId: String ,
    quantity: Int,
    createdAt: String
  }
`;

const resolvers = {
  Query: {
    loginUser: loginUser,
    currentUser: getUserFromCookies,
    getAllUsers: getAllUsers,
    getAllProducts: getAllProducts,
    getProduct: getProduct

  },
  Mutation: {
    createUser: createUser,
    updateUserRole: updatedUser,
    updateUserProfile: updateUserProfile,
    addProduct: addProduct,
    createSale: createSale
  }
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

// Typescript: req has the type NextRequest
const handler = startServerAndCreateNextHandler<NextRequest>(server, {
  context: async req => ({ req }),
});

export { handler as GET, handler as POST };