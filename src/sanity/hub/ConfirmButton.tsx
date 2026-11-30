import { useState } from "react";
import { Button, Card, Flex, Stack, Text } from "@sanity/ui";
import { TrashIcon } from "@sanity/icons/Trash";

/**
 * A remove/delete button that asks right there instead of a browser pop-up
 * (pop-ups look out of place and some in-app browsers block them).
 */
export function ConfirmButton({
  text,
  question,
  confirmText,
  disabled,
  onConfirm,
}: {
  text: string;
  question: string;
  confirmText: string;
  disabled?: boolean;
  onConfirm: () => void;
}) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <Button
        icon={TrashIcon}
        text={text}
        mode="bleed"
        tone="critical"
        disabled={disabled}
        onClick={() => setAsking(true)}
      />
    );
  }

  return (
    <Card padding={3} radius={2} tone="critical" border>
      <Stack gap={3}>
        <Text size={1}>{question}</Text>
        <Flex gap={2}>
          <Button text="Cancel" mode="ghost" style={{ flex: 1 }} onClick={() => setAsking(false)} />
          <Button
            text={confirmText}
            tone="critical"
            style={{ flex: 1 }}
            disabled={disabled}
            onClick={() => {
              setAsking(false);
              onConfirm();
            }}
          />
        </Flex>
      </Stack>
    </Card>
  );
}
