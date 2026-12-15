"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/app/lib/supabase/client";
import { User } from "@supabase/supabase-js";

let cachedUser: User | null = null;
let cachedLoading = true;
let subscribers: Array<(user: User | null, loading: boolean) => void> = [];

function notifySubscribers() {
  subscribers.forEach((cb) => cb(cachedUser, cachedLoading));
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(cachedUser);
  const [loading, setLoading] = useState(cachedLoading);

  useEffect(() => {
    const supabase = createClient();

    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      cachedUser = session?.user ?? null;
      cachedLoading = false;
      notifySubscribers();
    };

    if (cachedLoading) {
      getSession();
    } else {
      setUser(cachedUser);
      setLoading(cachedLoading);
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      cachedUser = session?.user ?? null;
      cachedLoading = false;
      notifySubscribers();
    });

    const cb = (u: User | null, l: boolean) => {
      setUser(u);
      setLoading(l);
    };
    subscribers.push(cb);

    return () => {
      subscribers = subscribers.filter((s) => s !== cb);
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    cachedUser = null;
    notifySubscribers();
  };

  return { user, loading, signOut };
}