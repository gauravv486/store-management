'use client'
import { useState } from "react"
import { Product } from "../../../generated/prisma";
import gqlClient from "@/lib/services/gql";
import { CREATE_SALE } from "@/lib/gql/mutation";

export default function AddSaleButton({ product } : {product : Product} ) {
    const [quantity, setQuantity] = useState(1);

    async function handleSale() {
        if (product.stock < quantity) {
            alert("Sale quantity cannot be more than avl stock")
        };

        try {
            const data : {
                createSale : boolean
            } = await gqlClient.request(CREATE_SALE , {
                id : product.id ,
                quantity
            })
            if(data?.createSale){
                alert("success")
            }
        } catch (error) {
            
        }

    }
    return (
        <div>
            <input value={quantity} onChange={e => setQuantity(Number.parseInt(e.target.value))} type="number" placeholder="Add quantity" />
            <button onClick={handleSale}>Add to sale</button>
        </div>
    )
}