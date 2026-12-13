"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabaseClient";
import type { User } from "@supabase/supabase-js";
import { useEffect, useRef, useState } from "react";
import ChatPopup from "./ChatPopup";


export default function Navbar() {
  async function logout() {
  await supabase.auth.signOut();
  router.push("/");
}

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
const [aboutMenuOpen, setAboutMenuOpen] = useState(false);
const aboutMenuRef = useRef<HTMLDivElement>(null);

const [mangaMenuOpen, setMangaMenuOpen] = useState(false);
const mangaMenuRef = useRef<HTMLDivElement>(null);

  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [avatar, setAvatar] = useState("");
  const [notificationCount, setNotificationCount] = useState(0);
  const [username, setUsername] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [chatUnreadCount, setChatUnreadCount] =
  useState(0);

  const [chatOpen, setChatOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);


  const clickCount = useRef(0);
  const clickTimer = useRef<NodeJS.Timeout | null>(null);

async function loadChatUnread() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    setChatUnreadCount(0);
    return;
  }

  const { count } = await supabase
    .from("creator_messages")
    .select("*", {
      count: "exact",
      head: true,
    })
    .eq("user_id", user.id)
    .eq("sender", "creator")
    .eq("is_read", false);

  setChatUnreadCount(count ?? 0);
}

useEffect(() => {
  async function loadUnread() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { count } = await supabase
      .from("notifications")
      .select("*", {
        count: "exact",
        head: true,
      })
      .eq("user_id", user.id)
      .eq("is_read", false);

    setNotificationCount(count ?? 0);
  }

  loadUnread();
}, []);

useEffect(() => {
  const channel = supabase
    .channel("notification-badge")
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "notifications",
      },
      async () => {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const { count } = await supabase
          .from("notifications")
          .select("*", {
            count: "exact",
            head: true,
          })
          .eq("user_id", user.id)
          .eq("is_read", false);

        setNotificationCount(count ?? 0);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}, []);


useEffect(() => {

   async function getUser() {
     const { data } = await supabase.auth.getUser();
     setUser(data.user);

     if (data.user) {

  const { data: profile } = await supabase
  .from("profiles")
  .select("avatar, username, is_admin")
  .eq("id", data.user.id)
  .single();

setAvatar(profile?.avatar ?? "");
setUsername(profile?.username ?? "");
setIsAdmin(profile?.is_admin ?? false);

await loadChatUnread();
  
      const { count } = await supabase
  .from("notifications")
  .select("*", { count: "exact", head: true })
  .eq("user_id", data.user.id)
  .eq("is_read", false);

setNotificationCount(count ?? 0);

}
   } 

   getUser();

   const {
     data: { subscription },
   } = supabase.auth.onAuthStateChange((_event, session) => {
     setUser(session?.user ?? null);
   });

   const notificationChannel = supabase
  .channel("navbar-notifications")
  .on(
    "postgres_changes",
    {
      event: "INSERT",
      schema: "public",
      table: "notifications",
    },
    async () => {

      const { data } = await supabase.auth.getUser();

      if (!data.user) return;

      const { count } = await supabase
  .from("notifications")
  .select("*", { count: "exact", head: true })
  .eq("user_id", data.user.id)
  .eq("is_read", false);

setNotificationCount(count ?? 0);
    }
  )
  .subscribe();

   return () => {
  subscription.unsubscribe();
  supabase.removeChannel(notificationChannel);
};
 }, []);

 useEffect(() => {
  const channel = supabase
    .channel("navbar-creator-messages")
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "creator_messages",
      },
      (payload) => {
        const message = payload.new as {
          sender?: string;
          user_id?: string;
        };

        if (message.sender === "creator") {
          setChatUnreadCount((count) => count + 1);
        }

        loadChatUnread();
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}, []);

useEffect(() => {
  function handleClickOutside(event: MouseEvent) {
    if (
  profileMenuRef.current &&
  !profileMenuRef.current.contains(event.target as Node)
) {
  setProfileMenuOpen(false);
}

if (
  aboutMenuRef.current &&
  !aboutMenuRef.current.contains(event.target as Node)
) {
  setAboutMenuOpen(false);
}

if (
  mangaMenuRef.current &&
  !mangaMenuRef.current.contains(event.target as Node)
) {
  setMangaMenuOpen(false);
}
  }

  document.addEventListener("mousedown", handleClickOutside);

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, []);

function handleLogoClick() {
  clickCount.current++;

  if (clickTimer.current) {
    clearTimeout(clickTimer.current);
  }

  if (clickCount.current === 8) {
    clickCount.current = 0;

    router.push("/creator");

    return;
  }

  clickTimer.current = setTimeout(() => {
    clickCount.current = 0;
  }, 800);
}
  
  return (
    <>
    <nav className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 md:px-10 py-3">

  <Image
    src="/logos/alamatika-navbar-v1.png"
    alt="Alamatika"
    width={250}
    height={80}
    priority
    onClick={handleLogoClick}
    className="h-8 md:h-12 w-auto hover:opacity-90 transition cursor-pointer"
  />


  <button
  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
  className="md:hidden text-3xl text-yellow-400"
>
  ☰
</button>

      <div className="hidden md:flex gap-8 text-sm md:text-base">
        <Link href="/" className="hover:text-yellow-400">Home</Link>

<div ref={mangaMenuRef} className="relative">
  <button
    onClick={() => setMangaMenuOpen(!mangaMenuOpen)}
    className="hover:text-yellow-400 transition"
  >
    Manga ▼
  </button>

  {mangaMenuOpen && (
    <div className="absolute mt-3 w-44 rounded-2xl bg-black/80 backdrop-blur-xl border border-yellow-500/40 shadow-2xl overflow-hidden">
      <Link
        href="/read"
        onClick={() => setMangaMenuOpen(false)}
        className="block px-5 py-4 hover:bg-zinc-800"
      >
        Read
      </Link>

      <Link
        href="/watch"
        onClick={() => setMangaMenuOpen(false)}
        className="block px-5 py-4 hover:bg-zinc-800"
      >
        Watch
      </Link>
    </div>
  )}
</div>

<Link href="/ai" className="hover:text-yellow-400">AI</Link>
<Link href="/community" className="hover:text-yellow-400">Community</Link>
<Link href="/news" className="hover:text-yellow-400">Updates</Link>
<Link href="/promotions" className="hover:text-yellow-400">Promotions</Link>
        <div
  ref={aboutMenuRef}
  className="relative"
>
  <button
    onClick={() => setAboutMenuOpen(!aboutMenuOpen)}
    className="hover:text-yellow-400 transition"
  >
    About ▼
  </button>

  {aboutMenuOpen && (
    <div className="absolute mt-3 w-56 rounded-2xl bg-black/60 backdrop-blur-xl border border-yellow-500/40 shadow-2xl overflow-hidden">

      <Link
        href="/about"
        onClick={() => setAboutMenuOpen(false)}
        className="block px-5 py-4 hover:bg-zinc-800"
      >
        📖 About
      </Link>

      <Link
        href="/about/privacy"
        onClick={() => setAboutMenuOpen(false)}
        className="block px-5 py-4 hover:bg-zinc-800"
      >
        🔒 Privacy Policy
      </Link>

      <Link
        href="/about/terms"
        onClick={() => setAboutMenuOpen(false)}
        className="block px-5 py-4 hover:bg-zinc-800"
      >
        📜 Terms of Service
      </Link>

      <Link
        href="/about/faq"
        onClick={() => setAboutMenuOpen(false)}
        className="block px-5 py-4 hover:bg-zinc-800"
      >
        ❓ FAQ
      </Link>

      <Link
        href="/about/contact"
        onClick={() => setAboutMenuOpen(false)}
        className="block px-5 py-4 hover:bg-zinc-800"
      >
        ✉️ Contact
      </Link>

    </div>
  )}
</div>

{user && (
  <>
    <Link
      href="/notifications"
      className="relative hover:opacity-80 transition flex items-center"
    >
      <span className="text-2xl">🔔</span>

      {notificationCount > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold px-1">
          {notificationCount}
        </span>
      )}
    </Link>

    <button
      type="button"
      onClick={() => setChatOpen(true)}
      className="relative hover:opacity-80 transition text-2xl"
    >
      💬

      {chatUnreadCount > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold px-1">
          {chatUnreadCount > 99
            ? "99+"
            : chatUnreadCount}
        </span>
      )}
    </button>
  </>
)}

        {user ? (
  <div
  ref={profileMenuRef}
  className="relative"
>

  <button
  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
  className="flex items-center gap-2 hover:opacity-80 transition"
>
  {avatar ? (
    <img
      src={avatar}
      alt="Profile"
      className="w-9 h-9 rounded-full object-cover border border-yellow-500"
    />
  ) : (
    <div className="w-9 h-9 rounded-full bg-zinc-700 flex items-center justify-center">
      👤
    </div>
  )}

  <span className="text-gray-400 text-xs">▼</span>
</button>

  {profileMenuOpen && (

    <div className="absolute right-0 mt-3 z-50 w-64 rounded-2xl bg-black/60 backdrop-blur-xl border border-yellow-500/40 shadow-2xl overflow-hidden">

  <div className="flex items-center gap-4 px-5 py-5 border-b border-zinc-700">

    {avatar ? (
      <img
        src={avatar}
        alt={username}
        className="w-14 h-14 rounded-full object-cover border-2 border-yellow-500"
      />
    ) : (
      <div className="w-14 h-14 rounded-full bg-zinc-700 flex items-center justify-center text-xl">
        👤
      </div>
    )}

    <div className="overflow-hidden">
      <p className="font-bold text-yellow-400 truncate">
        {username}
      </p>

      <p className="text-xs text-gray-500 truncate">
        @{username.toLowerCase()}
      </p>
    </div>

  </div>

  <Link
  href="/profile"
  onClick={() => setProfileMenuOpen(false)}
  className="block px-5 py-4 hover:bg-zinc-800"
>
  👤 My Profile
</Link>

{isAdmin && (
  <Link
    href="/admin"
    onClick={() => setProfileMenuOpen(false)}
    className="block px-5 py-4 text-yellow-400 hover:bg-zinc-800 border-t border-zinc-800"
  >
    🛡️ View as Admin
  </Link>
)}

<Link
  href="/profile/posts"
  onClick={() => setProfileMenuOpen(false)}
  className="block px-5 py-4 hover:bg-zinc-800"
>
  📄 My Posts
</Link>

<Link
  href="/profile/bookmarks"
  onClick={() => setProfileMenuOpen(false)}
  className="block px-5 py-4 hover:bg-zinc-800"
>
  🔖 Bookmarks
</Link>


<Link
  href="/wallet"
  onClick={() => setProfileMenuOpen(false)}
  className="block px-5 py-4 hover:bg-zinc-800"
>
  💎 Wallet
</Link>

<Link
  href="/profile/settings"
  onClick={() => setProfileMenuOpen(false)}
  className="block px-5 py-4 hover:bg-zinc-800 border-t border-zinc-800"
>
  ⚙️ Account Settings
</Link>


      <button
  onClick={logout}
  className="w-full text-left px-5 py-4 hover:bg-red-700 transition"
>
  🚪 Logout
</button>

    </div>

  )}

</div>
) : (
  <Link
    href="/login"
    onClick={() => setProfileMenuOpen(false)}
    className="px-4 py-2 rounded-lg border border-yellow-500 text-yellow-400 hover:bg-yellow-500 hover:text-black transition"
  >
    Login
  </Link>
)}

        
</div>

{mobileMenuOpen && (
  <div className="fixed top-20 left-0 w-full max-h-[calc(100vh-5rem)] overflow-y-auto bg-black/60 backdrop-blur-xl border-b border-yellow-500/20 shadow-2xl z-40 flex flex-col items-center py-5 gap-3 md:hidden text-sm">

    <Link href="/" onClick={() => setMobileMenuOpen(false)}>
      Home
    </Link>

    <button
  onClick={() => setMangaMenuOpen(!mangaMenuOpen)}
  className="hover:text-yellow-400"
>
  Manga {mangaMenuOpen ? "▲" : "▼"}
</button>

{mangaMenuOpen && (
  <div className="flex flex-col items-center gap-3">
    <Link
      href="/read"
      onClick={() => {
        setMobileMenuOpen(false);
        setMangaMenuOpen(false);
      }}
    >
      Read
    </Link>

    <Link
      href="/watch"
      onClick={() => {
        setMobileMenuOpen(false);
        setMangaMenuOpen(false);
      }}
    >
      Watch
    </Link>
  </div>
)}

    <Link href="/ai" onClick={() => setMobileMenuOpen(false)}>
  AI
</Link>

<Link href="/news" onClick={() => setMobileMenuOpen(false)}>
  Updates
</Link>

<Link href="/promotions" onClick={() => setMobileMenuOpen(false)}>
  Promotions
</Link>

    <Link href="/community" onClick={() => setMobileMenuOpen(false)}>
      Community
    </Link>

    <Link href="/about" onClick={() => setMobileMenuOpen(false)}>
      About
    </Link>

    {user ? (
      <>
        <Link
  href="/profile"
  onClick={() => setMobileMenuOpen(false)}
>
  👤 {username}
</Link>

        {isAdmin && (
  <Link
    href="/admin"
    onClick={() => setMobileMenuOpen(false)}
    className="text-yellow-400"
  >
    🛡️ View as Admin
  </Link>
)}

<button
  onClick={() => {
    setMobileMenuOpen(false);
    setChatOpen(true);
  }}
  className="flex items-center gap-2"
>
  💬 Creator

  {chatUnreadCount > 0 && (
    <span className="bg-red-600 text-white rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold">
      {chatUnreadCount > 99
        ? "99+"
        : chatUnreadCount}
    </span>
  )}
</button>

        <Link href="/notifications" onClick={() => setMobileMenuOpen(false)}>
          Notifications
        </Link>

        <Link
  href="/profile/posts"
  onClick={() => setMobileMenuOpen(false)}
>
  📄 My Posts
</Link>

<Link
  href="/profile/bookmarks"
  onClick={() => setMobileMenuOpen(false)}
>
  🔖 Bookmarks
</Link>

<Link
  href="/wallet"
  onClick={() => setMobileMenuOpen(false)}
>
  💎 Wallet
</Link>

<Link
  href="/profile/settings"
  onClick={() => setMobileMenuOpen(false)}
>
  ⚙️ Account Settings
</Link>

        <button
          onClick={() => {
            setMobileMenuOpen(false);
            logout();
          }}
          className="text-red-400"
        >
          Logout
        </button>
      </>
    ) : (
      <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
        Login
      </Link>
    )}

  </div>
)}


    </nav>
    <ChatPopup
  open={chatOpen}
  onClose={() => setChatOpen(false)}
  hideButton
/>
    </>
    
  );

  
}
