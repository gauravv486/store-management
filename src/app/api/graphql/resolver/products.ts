import prismaclient from "@/lib/services/prisma";
import { ProductCategory } from "../../../../../generated/prisma";

export async function addProduct(_: any, args: {
    title: string,
    description: string,
    category: ProductCategory,
    price: number,
    stock: number,
    imageUrl: string
}) {
    try {
        const createProduct = await prismaclient.product.create({
            data: args
        })
        return createProduct
    } catch (error) {
        return null
    }
}

export async function getAllProducts() {
    try {
        const products = await prismaclient.product.findMany();
        return products;
    } catch (error) {
        return null
    }
}

// export async function getProduct(_: any, args: { productId: string }) {
//     try {
//         const product = await prismaclient.product.findUnique({
//             where: {
//                 id: args.productId
//             },
//             include: {
//                 sales: {
//                     orderBy: {
//                         createdAt: "desc"
//                     }
//                 }
//             }
//         });

//         return product;
//     } catch (error) {
//         console.error("Error fetching product:", error);
//         return null;
//     }
// }

export async function getProduct(_: any, args: { productId: string }) {
    try {
        const product = await prismaclient.product.findUnique({
            where: {
                id: args.productId
            },
            include: {
                sales: true
            }
        });

        return product;
    } catch (error) {
        console.error("Error fetching product:", error);
        return null;
    }
}


export async function createSale(_: any, args: {
    id: string,
    quantity: number
}) {
    try {
        const sale = await prismaclient.sale.create({
            data: {
                productId: args.id,
                quantity: args.quantity
            }
        })
        if (sale) {
            await prismaclient.product.update({
                where: {
                    id: args.id
                },
                data: {
                    stock: {
                        decrement: args.quantity
                    }
                }
            })
        }
        return true
    } catch (error) {
        return false
    }
}