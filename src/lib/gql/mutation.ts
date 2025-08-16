import { gql } from "graphql-request";

export const CREATE_USER = gql`
    mutation Mutation($name: String!, $username: String!, $email: String!, $password: String!, $role: String!) {
    createUser(name: $name, username: $username, email: $email, password: $password, role: $role) {
    id
    name
    username
    email
    role
  }
}
`

export const ADD_PRODUCT = gql`
mutation Mutation($title: String!, $description: String!, $category: String!, $price: Float!, $stock: Int!, $imageUrl: String!) {
  addProduct(title: $title, description: $description, category: $category, price: $price, stock: $stock, imageUrl: $imageUrl) {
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

export const CREATE_SALE = gql`
mutation CreateSale($id: String!, $quantity: Int!) {
  createSale(id: $id, quantity: $quantity)
}
`