"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/dialog"
import { RenameConversationForm } from "./rename-conversation-form"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface RenameConversationDialogProps {
  /** UUID of the repository this conversation belongs to. */
  repositoryId: string
  /** UUID of the conversation to rename. */
  conversationId: string
  /** Current title of the conversation. */
  currentTitle: string
  /** Controlled open state. */
  open: boolean
  /** Called when the dialog wants to change its open state. */
  onOpenChange: (open: boolean) => void
}

// ---------------------------------------------------------------------------
// Component
/**
 * Provides a controlled dialog for renaming a conversation.
 *
 * @param repositoryId - The repository containing the conversation
 * @param conversationId - The conversation to rename
 * @param currentTitle - The conversation's current title
 * @param open - Whether the dialog is open
 * @param onOpenChange - Called when the dialog's open state changes
 */

export function RenameConversationDialog({
  repositoryId,
  conversationId,
  currentTitle,
  open,
  onOpenChange,
}: RenameConversationDialogProps) {
  const [isPending, setIsPending] = useState(false)

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        // Block close while the mutation is in-flight.
        if (!nextOpen && isPending) return
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent showCloseButton={!isPending}>
        <DialogHeader>
          <DialogTitle>Rename Conversation</DialogTitle>
          <DialogDescription>
            Update the title of this conversation.
          </DialogDescription>
        </DialogHeader>
        <RenameConversationForm
          repositoryId={repositoryId}
          conversationId={conversationId}
          currentTitle={currentTitle}
          onSuccess={() => onOpenChange(false)}
          onPendingChange={setIsPending}
        />
      </DialogContent>
    </Dialog>
  )
}
