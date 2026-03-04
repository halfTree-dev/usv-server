import { defineStore } from 'pinia'

export interface USV {
    client_id: string;
    lastUpdate: number; // Unix timestamp
}

export const useAppStore = defineStore('app', {
    state: () => ({
        usvList: [] as USV[],
        currentUsvData: null as any,
        mySocketId: '' as string,           // This client's socket ID
        lockHolderSocketId: null as string | null  // Who currently holds control (null = nobody)
    }),
    getters: {
        // True only if I am the current lock holder
        isControlActive: (state): boolean => {
            return !!state.mySocketId && state.mySocketId === state.lockHolderSocketId;
        },
        // True if someone else holds the lock
        isLockedByOther: (state): boolean => {
            return !!state.lockHolderSocketId && state.lockHolderSocketId !== state.mySocketId;
        }
    },
    actions: {
        updateUsvList(list: USV[]) {
            this.usvList = list;
        },
        updateCurrentUsvData(data: any) {
            this.currentUsvData = data;
        },
        setMySocketId(id: string) {
            this.mySocketId = id;
        },
        updateLockStatus(lockHolderSocketId: string | null) {
            this.lockHolderSocketId = lockHolderSocketId;
        }
    }
})