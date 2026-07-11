# ADR 1: Offline P2P Synchronization via Compressed QR Codes

## Status
Approved

## Context
The application is designed for children to study Year 2 Islamic school subjects. It must run offline-first as a Progressive Web App (PWA) on multiple local devices (e.g., sharing a phone or tablet). Because multiple children (e.g., siblings) will use the app, progress needs to be synced across devices without relying on a centralized database or paying for cloud hosting.

We considered three sync mechanisms:
1.  **True WebRTC P2P Sync (PeerJS)**: Real-time direct communication between devices, but requires a third-party signaling server (creating a dependency and point of failure) and can fail on strict cellular/firewalled networks.
2.  **User-Owned Cloud Sync (Google Drive API)**: Stores progress in the user's Drive, but requires internet access and a Google account.
3.  **QR Code Sync**: Compresses the progress database and outputs a QR code that the other device scans to merge the history.

## Decision
We will implement **Compressed QR Code Sync** as the primary synchronization method. The entire user progress database (specifically the activity logs) will be compressed into a compact payload. 

A two-way handshake will be performed:
1.  Device B scans Device A's "Sync" QR code.
2.  Device B merges the logs using a chronological, timestamped append-only merge strategy.
3.  Device B displays a "Merge Success" QR code.
4.  Device A scans Device B's new QR code to receive the fully synced state.

## Consequences
*   **Positives**:
    *   100% offline-capable; does not require internet connection or servers.
    *   No server hosting costs or database maintenance overhead.
    *   Secure, private, and instantaneous.
*   **Negatives**:
    *   Requires the two devices to be physically next to each other.
    *   Data payload must remain small enough to fit within QR code density limits (typically <3KB). We must strictly prune or aggregate old history logs if they grow too large.
