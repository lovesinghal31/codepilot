"use client"

import { useEffect, useRef } from "react"
import { useForm } from "@tanstack/react-form"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { RiLoader4Line } from "@remixicon/react"
import {
  updateConversationSchema,
  type UpdateConversationDto,
} from "@repo/shared/schemas/dto/conversation.dto"
import { conversationMutations } from "@/lib/react-query/conversation/mutations"
import { getErrorMessage } from "@/lib/error-handler"
import { Button } from "@repo/ui/components/button"
import { Input } from "@repo/ui/components/input"
import { Field, FieldError, FieldLabel } from "@repo/ui/components/field"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface RenameConversationFormProps {
  /** UUID of the repository this conversation belongs to. */
  repositoryId: string
  /** UUID of the conversation to rename. */
  conversationId: string
  /** Current title of the conversation. */
  currentTitle: string
  /** Called after the mutation succeeds so the parent can close the dialog. */
  onSuccess?: () => void
  /** Notifies the parent when the mutation pending state changes. */
  onPendingChange?: (isPending: boolean) => void
}

// ---------------------------------------------------------------------------
// Component
/**
 * Provides a form for renaming a conversation.
 *
 * @param repositoryId - The repository containing the conversation
 * @param conversationId - The conversation to rename
 * @param currentTitle - The conversation's current title
 * @param onSuccess - Callback invoked after the title is unchanged or successfully updated
 * @param onPendingChange - Callback invoked when the rename request's pending state changes
 */

export function RenameConversationForm({
  repositoryId,
  conversationId,
  currentTitle,
  onSuccess,
  onPendingChange,
}: RenameConversationFormProps) {
  const queryClient = useQueryClient()
  const inputRef = useRef<HTMLInputElement>(null)
  const mutation = useMutation(conversationMutations.rename(queryClient))

  // Keep the parent (dialog) in sync with mutation pending state so it can
  // prevent dismissal while the request is in-flight.
  useEffect(() => {
    onPendingChange?.(mutation.isPending)
  }, [mutation.isPending, onPendingChange])

  // Select the existing title text so the user can immediately start typing.
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.select(), 50)
    return () => clearTimeout(timer)
  }, [])

  const form = useForm({
    defaultValues: {
      title: currentTitle,
    } as UpdateConversationDto,
    validators: {
      onSubmit: updateConversationSchema,
    },
    onSubmit: async ({ value }) => {
      // Trim whitespace and skip if nothing changed.
      const trimmedTitle = value.title.trim()
      if (trimmedTitle === currentTitle) {
        onSuccess?.()
        return
      }

      await mutation.mutateAsync({
        body: { title: trimmedTitle },
        params: { repositoryId, conversationId },
      })
      form.reset()
      onSuccess?.()
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        mutation.reset()
        void form.handleSubmit()
      }}
      noValidate
    >
      <div className="flex flex-col gap-4">
        {/* ---- Title field ---- */}
        <form.Field name="title">
          {(field) => (
            <Field data-invalid={field.state.meta.errors.length > 0}>
              <FieldLabel htmlFor="rename-conversation-title">Title</FieldLabel>
              <Input
                ref={inputRef}
                id="rename-conversation-title"
                autoFocus
                placeholder="e.g. Refactor auth module"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                disabled={mutation.isPending}
                aria-invalid={field.state.meta.errors.length > 0}
              />
              {field.state.meta.errors.length > 0 && (
                <FieldError>
                  {typeof field.state.meta.errors[0] === "string"
                    ? field.state.meta.errors[0]
                    : field.state.meta.errors[0]?.message}
                </FieldError>
              )}
            </Field>
          )}
        </form.Field>

        {/* ---- Server error ---- */}
        {mutation.isError && (
          <FieldError>{getErrorMessage(mutation.error)}</FieldError>
        )}

        {/* ---- Actions ---- */}
        <div className="flex justify-end">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <>
                <RiLoader4Line className="size-3.5 animate-spin" />
                Renaming…
              </>
            ) : (
              "Rename"
            )}
          </Button>
        </div>
      </div>
    </form>
  )
}
