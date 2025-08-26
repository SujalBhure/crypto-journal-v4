import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import React from "react";

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({ title, children, className }) => {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="pl-2 h-[300px]">
        {children}
      </CardContent>
    </Card>
  );
};
