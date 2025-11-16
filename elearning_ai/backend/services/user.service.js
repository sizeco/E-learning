const {
  registerParentAuth,
  loginParent,
  createParentProfile,
  getParentProfileByAuthId,
  updateParentProfile,
  createChildProfile,
  linkParentChild,
  upsertFaceEmbedding,
  getChildProfile,
} = require('../repositories/user.repo');

function toFaceEmbeddingPayload(faceEmbedding) {
  if (!faceEmbedding) return {};
  if (Array.isArray(faceEmbedding)) {
    return { faceEmbeddingVector: faceEmbedding };
  }

  if (typeof faceEmbedding === 'string') {
    return { faceEmbeddingBuffer: Buffer.from(faceEmbedding, 'base64') };
  }

  throw new Error('Invalid face embedding format');
}

async function ensureParentProfile(authUserId) {
  const profile = await getParentProfileByAuthId(authUserId);
  if (!profile) {
    throw new Error('Parent profile not found');
  }
  return profile;
}

const UserService = {
  async registerParent(payload) {
    const authUser = await registerParentAuth(payload);
    const profile = await createParentProfile({
      authUserId: authUser.id,
      fullName: payload.fullName,
      phoneNumber: payload.phoneNumber,
    });

    return { authUser, profile };
  },

  async loginParent(payload) {
    return loginParent(payload);
  },

  async getProfile(authUserId) {
    return ensureParentProfile(authUserId);
  },

  async updateProfile(authUserId, updates) {
    await ensureParentProfile(authUserId);
    return updateParentProfile(authUserId, updates);
  },

  async createChildForParent(authUserId, childPayload) {
    const parentProfile = await ensureParentProfile(authUserId);
    const child = await createChildProfile({
      parentProfileId: parentProfile.id,
      ...childPayload,
    });

    if (childPayload.faceEmbedding) {
      await upsertFaceEmbedding({
        childId: child.id,
        ...toFaceEmbeddingPayload(childPayload.faceEmbedding),
      });
    }

    await linkParentChild({
      parentProfileId: parentProfile.id,
      childId: child.id,
      relationship: 'guardian',
    });

    return child;
  },

  async linkChild(authUserId, childId, { relationship }) {
    const parentProfile = await ensureParentProfile(authUserId);
    const child = await getChildProfile(childId);
    if (!child) throw new Error('Child not found');

    await linkParentChild({ parentProfileId: parentProfile.id, childId, relationship });
    return { childId, parentProfileId: parentProfile.id, relationship };
  },

  async registerFaceEmbedding(authUserId, childId, faceEmbedding) {
    const parentProfile = await ensureParentProfile(authUserId);
    const child = await getChildProfile(childId);

    if (!child) throw new Error('Child not found');
    if (child.parent_profile_id !== parentProfile.id) {
      throw new Error('Child does not belong to this parent');
    }

    return upsertFaceEmbedding({
      childId,
      ...toFaceEmbeddingPayload(faceEmbedding),
    });
  },
};

module.exports = { UserService };
