"use client"

import { useState } from "react"
import { RiAddLine } from "@remixicon/react"
import { Button } from "@repo/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui/components/dialog"
import { CreateConversationForm } from "./create-conversation-form"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CreateConversationDialogProps {
  /** UUID of the repository this conversation belongs to. */
  repositoryId: string
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * Displays a dialog for creating a conversation associated with a repository.
 *
 * @param props - Component properties.
 * @param props.repositoryId - Identifier of the repository associated with the conversation.
 */

export function CreateConversationDialog({
  repositoryId,
}: CreateConversationDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        // Block close while the mutation is in-flight.
        if (!nextOpen && isPending) return
        setOpen(nextOpen)
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <RiAddLine className="size-3.5" />
        New Conversation
      </DialogTrigger>
      <DialogContent showCloseButton={!isPending}>
        <DialogHeader>
          <DialogTitle>Create Conversation</DialogTitle>
          <DialogDescription>
            Start a new conversation for this repository.
          </DialogDescription>
        </DialogHeader>
        <CreateConversationForm
          repositoryId={repositoryId}
          onSuccess={() => setOpen(false)}
          onPendingChange={setIsPending}
        />
      </DialogContent>
    </Dialog>
  )
}
