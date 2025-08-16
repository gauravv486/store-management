//@ts-nocheck
'use client'
import { GET_PRODUCT } from "@/lib/gql/queries";
import gqlClient from "@/lib/services/gql";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Product } from "../../../../generated/prisma";
import AddSaleButton from "@/components/button/AddSaleButton";
import ProductSaleChart from "@/components/ProductSaleChart";
import { Card, Text, Flex, Box, Badge } from "@radix-ui/themes";

export default function ProductDetails() {
  const [product, setproduct] = useState<Product | null>(null);
  const params = useParams();
  const id = params.id;

  useEffect(() => {
    async function getProductDetails() {
      const data: { getProduct: Product } = await gqlClient.request(GET_PRODUCT, {
        productId: id,
      });

      const productdetail = data?.getProduct;
      setproduct(productdetail);
    }
    getProductDetails();
  }, [id]);

  const chartData =
    product?.sales?.map((sale) => {
      const date = new Date(Number.parseInt(sale.createdAt));
      const format =
        date.getDate() + "-" + (date.getMonth() + 1) + "-" + date.getFullYear();
      return { date: format, quantity: sale.quantity };
    }) || [];

  return (
    <div className="p-6 space-y-8">
      {product && (
        <Card className="p-6 shadow-md space-y-6">
          {/* Title + stock */}
          <Flex justify="between" align="center">
            <Box>
              <Text as="div" size="4" weight="bold">
                {product?.title}
              </Text>
              <Text as="div" color="gray" size="2">
                {product?.description}
              </Text>
            </Box>

            <Badge
              size="2"
              color={
                product.stock > 5
                  ? "green"
                  : product.stock > 0
                  ? "yellow"
                  : "red"
              }
            >
              {product.stock > 0
                ? `${product.stock} in stock`
                : "Out of stock"}
            </Badge>
          </Flex>

          {/* Price + Add Sale Button */}
          <Flex justify="between" align="center">
            <Text size="3" weight="medium">
              ₹ {product.price.toFixed(2)}
            </Text>
            <AddSaleButton product={product} />
          </Flex>

          {/* Chart */}
          <Box>
            <Text as="div" size="2" weight="bold" className="mb-2">
              Sales History
            </Text>
            <div className="w-full h-64">
              <ProductSaleChart data={chartData} />
            </div>
          </Box>
        </Card>
      )}
    </div>
  );
}
