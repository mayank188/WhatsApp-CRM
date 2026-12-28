import { validate } from "class-validator";
import { CreateUploadDto } from "./create-upload.dto";

describe("CreateUploadDto", () => {
  const makeInput = (overrides: Partial<CreateUploadDto> = {}) => Object.assign(new CreateUploadDto(), {
    fileName: "attachment.pdf",
    contentType: "application/pdf",
    sizeBytes: 1024,
    ...overrides,
  });

  it.each([
    ["JPEG", "image/jpeg"],
    ["MP4", "video/mp4"],
    ["Word", "application/msword"],
    ["Excel XLS", "application/vnd.ms-excel"],
    ["Excel XLSX", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
    ["PowerPoint", "application/vnd.ms-powerpoint"],
    ["CSV", "text/csv"],
  ])("accepts %s attachments", async (_label, contentType) => {
    await expect(validate(makeInput({ contentType }))).resolves.toHaveLength(0);
  });

  it("rejects unknown MIME types", async () => {
    const errors = await validate(makeInput({ contentType: "application/octet-stream" }));
    expect(errors.some((error) => error.property === "contentType")).toBe(true);
  });

  it("rejects files larger than 25 MB", async () => {
    const errors = await validate(makeInput({ sizeBytes: 25 * 1024 * 1024 + 1 }));
    expect(errors.some((error) => error.property === "sizeBytes")).toBe(true);
  });
});
