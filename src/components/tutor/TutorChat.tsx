"use client";

import { useState } from "react";
import { Profile } from "@/types";
import { TutorContext } from "@/lib/tutor-prompt";
import AjarnButton from "./AjarnButton";
import ChatSheet from "./ChatSheet";

interface TutorChatProps {
  profile: Profile;
  context: TutorContext;
}

export default function TutorChat({ profile, context }: TutorChatProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <AjarnButton language={profile.language} onClick={() => setOpen(true)} />
      {open && <ChatSheet profile={profile} context={context} onClose={() => setOpen(false)} />}
    </>
  );
}
