import { gql } from "graphql-request";

export const LOGIN_USER = gql`
    query Query($userCred: String!, $password: String!) {
        loginUser(userCred: $userCred, password: $password)  
    }
`

export const GET_ALL_USERS = gql`
query Query {
  getAllUsers {
    id
    name
    username
    email
    avatar
    role
  }
}
`

export const GET_ALL_PRODUCTS = gql`
  query Query {
  getAllProducts {
    id
    title
    description
    price
    stock
    imageUrl
    category
  }
}
`

export const GET_PRODUCT = gql`
query GetProduct($productId: String!) {
  getProduct(productId: $productId) {
    id
    title
    description
    price
    stock
    imageUrl
    category
    sales {
      id
      productId
      quantity
      createdAt
    }
  }
}
`