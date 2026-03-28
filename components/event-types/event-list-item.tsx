"use client";

import React, { useState, useEffect } from "react";
import { Link as LinkIcon, ExternalLink, MoreHorizontal, Clock, EyeOff, Trash2, Pencil } from "lucide-react";
import Link from "next/link";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { apiClient } from "@/lib/api";

interface EventListItemProps {
  id: string;
  title: string;
  slug: string;
  duration: number;
  description?: string;
  isHidden?: boolean;
  onDelete?: (id: string) => void;
}

export function EventListItem({
  id,
  title,
  slug,
  duration,
  isHidden = false,
  onDelete,
}: EventListItemProps) {
  const [username, setUsername] = useState<string>("");

  useEffect(() => {
    // Get the current user's username from the API
    const fetchUsername = async () => {
      try {
        const events = await apiClient.getEventTypes();
        if (events.length > 0) {
          // Extract username from the first event's userId or fetch user info
          // For now, we'll use a default, but ideally this comes from the user's profile
          const storedUsername = localStorage.getItem('currentUsername');
          if (storedUsername) {
            setUsername(storedUsername);
          } else {
            // Fallback to 'user' if no username is stored
            setUsername('user');
          }
        }
      } catch (error) {
        console.error('Failed to fetch username:', error);
        setUsername('user');
      }
    };

    fetchUsername();
  }, []);

  const publicUrl = username ? `${window.location.origin}/${username}/${slug}` : '';

  return (
    <div className="flex items-center justify-between py-4 px-4 hover:bg-white/5 transition-colors border-b border-white/10 last:border-0 group">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-white">{title}</h3>
          <span className="text-sm text-muted-foreground font-medium">/{slug}</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="bg-white/10 hover:bg-white/20 text-white border-0 h-5 px-1.5 gap-1 font-medium">
            <Clock className="h-3 w-3" />
            {duration}m
          </Badge>
          {isHidden && (
            <div className="flex items-center gap-1.5 text-muted-foreground ml-2">
              <span className="text-xs font-medium">Hidden</span>
              <EyeOff className="h-3 w-3" />
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center mr-4">
          <Switch 
            defaultChecked={!isHidden} 
            className="data-[state=checked]:bg-white data-[state=unchecked]:bg-white/20"
          />
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10 text-muted-foreground hover:text-white">
            <ExternalLink className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 hover:bg-white/10 text-muted-foreground hover:text-white"
            onClick={() => {
              if (publicUrl) {
                navigator.clipboard.writeText(publicUrl);
                alert("Link copied!");
              }
            }}
          >
            <LinkIcon className="h-4 w-4" />
          </Button>
          <a href={publicUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10 text-muted-foreground hover:text-white">
              <ExternalLink className="h-4 w-4" />
            </Button>
          </a>
          <Link href={`/event-types/new?id=${id}`}>
            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10 text-muted-foreground hover:text-white">
              <Pencil className="h-4 w-4" />
            </Button>
          </Link>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 hover:bg-red-500/10 text-muted-foreground hover:text-red-500"
            onClick={() => onDelete?.(id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10 text-muted-foreground hover:text-white">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
