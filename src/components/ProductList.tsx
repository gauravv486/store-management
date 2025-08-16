'use client'
import gqlClient from "@/lib/services/gql";
import { useEffect, useState } from "react";
import { Product } from "../../generated/prisma";
import { GET_ALL_PRODUCTS } from "@/lib/gql/queries";
import Link from "next/link";
import { Card, Flex, Text, Badge, Box } from "@radix-ui/themes";

const ProductList = () => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    async function getAllProducts() {
      const data: { getAllProducts: Product[] } =
        await gqlClient.request(GET_ALL_PRODUCTS);

      setProducts(data?.getAllProducts || []);
    }
    getAllProducts();
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((item) => (
        <Link key={item.id} href={`/product/${item.id}`}>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <Box className="space-y-3">
              {/* Info */}
              <div>
                <Text as="div" weight="bold" size="3">
                  {item.title}
                </Text>
                <Text as="div" color="gray" size="2" className="line-clamp-2">
                  {item.description}
                </Text>
              </div>

              {/* Price & Stock */}
              <Flex justify="between" align="center">
                <Text weight="medium" size="2">
                  ₹ {item.price}
                </Text>
                <Badge
                  color={item.stock > 5 ? "green" : item.stock > 0 ? "yellow" : "red"}
                  variant="soft"
                >
                  {item.stock > 0 ? `${item.stock} in stock` : "Out of stock"}
                </Badge>
              </Flex>
            </Box>
          </Card>
        </Link>
      ))}
    </div>
  );
};

export default ProductList;
