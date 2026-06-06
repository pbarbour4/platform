import { Context, Contract } from "fabric-contract-api";

type AttestationType = "PLEDGE" | "RELEASE";
type EncumbranceStatus = "AVAILABLE" | "PLEDGED" | "RELEASED";

type EncumbranceRecord = {
  recordType: "encumbrance";
  encumbranceId: string;
  lifecycleId: string;
  investorId: string;
  assetId: string;
  amount: string;
  pledgeId: string;
  releaseId?: string;
  attestationHash: string;
  attestationType: AttestationType;
  status: EncumbranceStatus;
  createdAt: string;
  updatedAt: string;
};

type LifecycleEventRecord = {
  recordType: "lifecycleEvent";
  eventId: string;
  lifecycleId: string;
  encumbranceId: string;
  pledgeId: string;
  releaseId?: string;
  eventType: "PLEDGE_RECORDED" | "RELEASE_RECORDED";
  attestationHash: string;
  attestationType: AttestationType;
  status: EncumbranceStatus;
  createdAt: string;
};

type HoldingState = {
  investorId: string;
  assetId: string;
  available: string;
  encumbered: string;
  releasable: string;
  asOf: string;
};

export class EncumbranceLedgerContract extends Contract {
  public async RecordPledgeEncumbrance(
    ctx: Context,
    encumbranceId: string,
    lifecycleId: string,
    investorId: string,
    assetId: string,
    amount: string,
    pledgeId: string,
    attestationHash: string,
    createdAt: string,
    updatedAt: string
  ): Promise<string> {
    this.assertNonEmpty(encumbranceId, "encumbranceId");
    this.assertNonEmpty(lifecycleId, "lifecycleId");
    this.assertNonEmpty(investorId, "investorId");
    this.assertNonEmpty(assetId, "assetId");
    this.assertNonEmpty(amount, "amount");
    this.assertNonEmpty(pledgeId, "pledgeId");
    this.assertNonEmpty(attestationHash, "attestationHash");
    this.assertNonEmpty(createdAt, "createdAt");
    this.assertNonEmpty(updatedAt, "updatedAt");

    const existing = await this.getEncumbrance(ctx, encumbranceId);
    if (existing) {
      throw new Error(`Encumbrance ${encumbranceId} already exists`);
    }

    const record: EncumbranceRecord = {
      recordType: "encumbrance",
      encumbranceId,
      lifecycleId,
      investorId,
      assetId,
      amount,
      pledgeId,
      attestationHash,
      attestationType: "PLEDGE",
      status: "PLEDGED",
      createdAt,
      updatedAt
    };

    await this.putEncumbrance(ctx, record);

    const eventRecord: LifecycleEventRecord = {
      recordType: "lifecycleEvent",
      eventId: `${lifecycleId}-PLEDGE-${updatedAt}`,
      lifecycleId,
      encumbranceId,
      pledgeId,
      eventType: "PLEDGE_RECORDED",
      attestationHash,
      attestationType: "PLEDGE",
      status: "PLEDGED",
      createdAt: updatedAt
    };

    await this.putLifecycleEvent(ctx, eventRecord);
    await ctx.stub.setEvent("PledgeRecorded", Buffer.from(JSON.stringify(eventRecord)));

    return JSON.stringify(record);
  }

  public async RecordRelease(
    ctx: Context,
    encumbranceId: string,
    releaseId: string,
    attestationHash: string,
    updatedAt: string
  ): Promise<string> {
    this.assertNonEmpty(encumbranceId, "encumbranceId");
    this.assertNonEmpty(releaseId, "releaseId");
    this.assertNonEmpty(attestationHash, "attestationHash");
    this.assertNonEmpty(updatedAt, "updatedAt");

    const existing = await this.getEncumbrance(ctx, encumbranceId);
    if (!existing) {
      throw new Error(`Encumbrance ${encumbranceId} does not exist`);
    }

    if (existing.status === "RELEASED") {
      throw new Error(`Encumbrance ${encumbranceId} is already released`);
    }

    const updated: EncumbranceRecord = {
      ...existing,
      releaseId,
      attestationHash,
      attestationType: "RELEASE",
      status: "RELEASED",
      updatedAt
    };

    await this.putEncumbrance(ctx, updated);

    const eventRecord: LifecycleEventRecord = {
      recordType: "lifecycleEvent",
      eventId: `${existing.lifecycleId}-RELEASE-${updatedAt}`,
      lifecycleId: existing.lifecycleId,
      encumbranceId,
      pledgeId: existing.pledgeId,
      releaseId,
      eventType: "RELEASE_RECORDED",
      attestationHash,
      attestationType: "RELEASE",
      status: "RELEASED",
      createdAt: updatedAt
    };

    await this.putLifecycleEvent(ctx, eventRecord);
    await ctx.stub.setEvent("ReleaseRecorded", Buffer.from(JSON.stringify(eventRecord)));

    return JSON.stringify(updated);
  }

  public async GetHoldingState(ctx: Context, investorId: string, assetId: string): Promise<string> {
    this.assertNonEmpty(investorId, "investorId");
    this.assertNonEmpty(assetId, "assetId");

    const iter = await ctx.stub.getStateByPartialCompositeKey("encumbranceByInvestorAsset", [investorId, assetId]);

    const encumbrances: EncumbranceRecord[] = [];
    while (true) {
      const item = await iter.next();
      if (item.value?.value?.length) {
        const stateKey = Buffer.from(item.value.value).toString("utf8");
        const stateBytes = await ctx.stub.getState(stateKey);
        if (stateBytes.length > 0) {
          encumbrances.push(JSON.parse(Buffer.from(stateBytes).toString("utf8")) as EncumbranceRecord);
        }
      }
      if (item.done) {
        await iter.close();
        break;
      }
    }

    const encumbered = encumbrances
      .filter((record) => record.status === "PLEDGED")
      .reduce((sum, record) => sum + Number(record.amount), 0);

    const releasable = encumbrances
      .filter((record) => record.status === "PLEDGED")
      .reduce((sum, record) => sum + Number(record.amount), 0);

    const holding: HoldingState = {
      investorId,
      assetId,
      available: "0.00",
      encumbered: encumbered.toFixed(2),
      releasable: releasable.toFixed(2),
      asOf: new Date().toISOString()
    };

    return JSON.stringify(holding);
  }

  public async GetEncumbranceById(ctx: Context, encumbranceId: string): Promise<string> {
    this.assertNonEmpty(encumbranceId, "encumbranceId");

    const record = await this.getEncumbrance(ctx, encumbranceId);
    if (!record) {
      throw new Error(`Encumbrance ${encumbranceId} not found`);
    }

    return JSON.stringify(record);
  }

  public async GetLifecycleEvents(ctx: Context, lifecycleId: string): Promise<string> {
    this.assertNonEmpty(lifecycleId, "lifecycleId");

    const iter = await ctx.stub.getStateByPartialCompositeKey("lifecycleEvent", [lifecycleId]);
    const events: LifecycleEventRecord[] = [];

    while (true) {
      const item = await iter.next();
      if (item.value?.value?.length) {
        events.push(JSON.parse(Buffer.from(item.value.value).toString("utf8")) as LifecycleEventRecord);
      }
      if (item.done) {
        await iter.close();
        break;
      }
    }

    events.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return JSON.stringify(events);
  }

  private assertNonEmpty(value: string, fieldName: string): void {
    if (!value || value.trim().length === 0) {
      throw new Error(`${fieldName} is required`);
    }
  }

  private encumbranceKey(encumbranceId: string): string {
    return `ENCUMBRANCE_${encumbranceId}`;
  }

  private async getEncumbrance(ctx: Context, encumbranceId: string): Promise<EncumbranceRecord | undefined> {
    const state = await ctx.stub.getState(this.encumbranceKey(encumbranceId));
    if (!state || state.length === 0) {
      return undefined;
    }

    return JSON.parse(Buffer.from(state).toString("utf8")) as EncumbranceRecord;
  }

  private async putEncumbrance(ctx: Context, record: EncumbranceRecord): Promise<void> {
    const stateKey = this.encumbranceKey(record.encumbranceId);
    const recordBytes = Buffer.from(JSON.stringify(record));

    await ctx.stub.putState(stateKey, recordBytes);

    const investorAssetIndex = await ctx.stub.createCompositeKey("encumbranceByInvestorAsset", [
      record.investorId,
      record.assetId,
      stateKey
    ]);
    await ctx.stub.putState(investorAssetIndex, Buffer.from(stateKey));

    const lifecycleIndex = await ctx.stub.createCompositeKey("encumbranceByLifecycle", [record.lifecycleId, stateKey]);
    await ctx.stub.putState(lifecycleIndex, Buffer.from(stateKey));
  }

  private async putLifecycleEvent(ctx: Context, eventRecord: LifecycleEventRecord): Promise<void> {
    const eventKey = await ctx.stub.createCompositeKey("lifecycleEvent", [
      eventRecord.lifecycleId,
      eventRecord.createdAt,
      eventRecord.eventId
    ]);

    await ctx.stub.putState(eventKey, Buffer.from(JSON.stringify(eventRecord)));
  }
}
