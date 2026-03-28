"use client";

import { Copy, Edit, Trash, ExternalLink, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface EventCardProps {
  id: string;
  title: string;
  duration: number;
  description: string;
  slug: string;
}

export function EventCard({ title, duration, description, slug }: EventCardProps) {
  return (
    <Card className="group relative overflow-hidden transition-all duration-300 hover:border-primary/50 hover:shadow-xl bg-card hover-lift cursor-pointer">
      <CardHeader className="p-4 pb-2">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
              {title}
            </CardTitle>
            <CardDescription className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {duration} min
            </CardDescription>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10">
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="mb-4 text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
          {description}
        </p>
        <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1 h-8 text-xs font-medium gap-1.5 hover:bg-secondary transition-colors"
            onClick={() => {
              navigator.clipboard.writeText(`cal.com/user/${slug}`);
            }}
          >
            <Copy className="h-3.5 w-3.5" />
            Copy link
          </Button>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8 hover:bg-secondary">
              <Edit className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
            <Button variant="outline" size="icon" className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30">
              <Trash className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
