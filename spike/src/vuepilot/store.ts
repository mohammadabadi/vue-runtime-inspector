import type { VuePilotEvent } from './types'

const MAX_EVENTS = 500

export class TraceStore {
  private events: VuePilotEvent[] = []
  private sequence = 0
  private listeners = new Set<(events: VuePilotEvent[]) => void>()

  nextSequence(): number {
    this.sequence += 1
    return this.sequence
  }

  push(event: VuePilotEvent): void {
    this.events.push(event)
    if (this.events.length > MAX_EVENTS) {
      this.events = this.events.slice(-MAX_EVENTS)
    }
    this.emit()
  }

  clear(): void {
    this.events = []
    this.sequence = 0
    this.emit()
  }

  getAll(): VuePilotEvent[] {
    return [...this.events]
  }

  subscribe(listener: (events: VuePilotEvent[]) => void): () => void {
    this.listeners.add(listener)
    listener(this.getAll())
    return () => {
      this.listeners.delete(listener)
    }
  }

  private emit(): void {
    const snapshot = this.getAll()
    for (const listener of this.listeners) {
      listener(snapshot)
    }
  }
}

export const traceStore = new TraceStore()
