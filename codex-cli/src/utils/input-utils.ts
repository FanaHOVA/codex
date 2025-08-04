import type { ResponseInputItem } from "openai/resources/responses/responses";

import { fileTypeFromBuffer } from "file-type";
import fs from "fs/promises";
import path from "path";

type ContentItem = ResponseInputItem.Message["content"][number];

export async function createImageContentItems(
  images: Array<string>,
): Promise<Array<ContentItem>> {
  const out: Array<ContentItem> = [];
  for (const filePath of images) {
    try {
      /* eslint-disable no-await-in-loop */
      const binary = await fs.readFile(filePath);
      const kind = await fileTypeFromBuffer(binary);
      /* eslint-enable no-await-in-loop */
      const encoded = binary.toString("base64");
      const mime = kind?.mime ?? "application/octet-stream";
      out.push({
        type: "input_image",
        detail: "auto",
        image_url: `data:${mime};base64,${encoded}`,
      } as ContentItem);
    } catch {
      out.push({
        type: "input_text",
        text: `[missing image: ${path.basename(filePath)}]`,
      } as ContentItem);
    }
  }
  return out;
}

export async function createInputItem(
  text: string,
  images: Array<string>,
): Promise<ResponseInputItem.Message> {
  const inputItem: ResponseInputItem.Message = {
    role: "user",
    content: [{ type: "input_text", text }],
    type: "message",
  };

  const imageItems = await createImageContentItems(images);
  inputItem.content.push(...imageItems);

  return inputItem;
}
