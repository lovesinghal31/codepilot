"use client"

import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { RiLoader4Line } from "@remixicon/react"
import { conversationMutations } from "@/lib/react-query/conversation/mutations"
import { getErrorMessage } from "@/lib/error-handler"
import { Button } from "@repo/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/dialog"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface DeleteConversationDialogProps {
  /** UUID of the repository this conversation belongs to. */
  repositoryId: string
  /** UUID of the conversation to delete. */
  conversationId: string
  /** Controlled open state. */
  open: boolean
  /** Called when the dialog wants to change its open state. */
  onOpenChange: (open: boolean) => void
  /** Called after the mutation succeeds. */
  onSuccess: () => void
}

// ---------------------------------------------------------------------------
// Component
/**
 * Renders a confirmation dialog for deleting a conversation.
 *
 * @param repositoryId - The repository containing the conversation
 * @param conversationId - The conversation to delete
 * @param open - Whether the dialog is open
 * @param onOpenChange - Called when the dialog open state changes
 * @param onSuccess - Called after the conversation is deleted successfully
 */

export function DeleteConversationDialog({
  repositoryId,
  conversationId,
  open,
  onOpenChange,
  onSuccess,
}: DeleteConversationDialogProps) {
  const queryClient = useQueryClient()
  const mutation = useMutation(conversationMutations.delete(queryClient))
  const [error, setError] = useState<string | null>(null)

  const handleDelete = async () => {
    setError(null)
    try {
      await mutation.mutateAsync({
        params: { repositoryId, conversationId },
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        // Block close while the mutation is in-flight.
        if (!nextOpen && mutation.isPending) return
        if (!nextOpen) {
          setError(null)
          mutation.reset()
        }
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent showCloseButton={!mutation.isPending}>
        <DialogHeader>
          <DialogTitle>Delete Conversation</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this conversation? This action
            cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {/* ---- Inline error ---- */}
        {error && (
          <p className="text-xs text-destructive">{error}</p>
        )}

        <DialogFooter>
          <DialogClose
            render={
              <Button variant="outline" disabled={mutation.isPending} />
            }
          >
            Cancel
          </DialogClose>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => void handleDelete()}
          >
            {mutation.isPending ? (
              <>
                <RiLoader4Line className="size-3.5 animate-spin" />
                Deleting…
              </>
            ) : (
              "Delete Conversation"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
