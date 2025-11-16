const { supabase } = require('../config/supabase');

const TABLES = {
  PARENT_PROFILE: 'parent_profiles',
  CHILD_PROFILE: 'child_profiles',
  PARENT_CHILD_LINK: 'parent_child_links',
  FACE_EMBEDDING: 'child_face_embeddings',
};

async function registerParentAuth({ email, password, fullName, phoneNumber }) {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      role: 'parent',
      full_name: fullName,
      phone_number: phoneNumber,
    },
  });

  if (error) throw error;
  return data.user;
}

async function loginParent({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

async function createParentProfile({ authUserId, fullName, phoneNumber }) {
  const { data, error } = await supabase
    .from(TABLES.PARENT_PROFILE)
    .insert({ auth_user_id: authUserId, full_name: fullName, phone_number: phoneNumber })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

async function getParentProfileByAuthId(authUserId) {
  const { data, error } = await supabase
    .from(TABLES.PARENT_PROFILE)
    .select('*, children:child_profiles(*), links:parent_child_links(*)')
    .eq('auth_user_id', authUserId)
    .single();

  if (error) throw error;
  return data;
}

async function updateParentProfile(authUserId, updates) {
  const { data, error } = await supabase
    .from(TABLES.PARENT_PROFILE)
    .update({
      ...(updates.fullName && { full_name: updates.fullName }),
      ...(typeof updates.phoneNumber !== 'undefined' && { phone_number: updates.phoneNumber }),
    })
    .eq('auth_user_id', authUserId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

async function createChildProfile({ parentProfileId, firstName, lastName, age, gradeLevel, interests }) {
  const { data, error } = await supabase
    .from(TABLES.CHILD_PROFILE)
    .insert({
      parent_profile_id: parentProfileId,
      first_name: firstName,
      last_name: lastName,
      age,
      grade_level: gradeLevel,
      interests,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

async function linkParentChild({ parentProfileId, childId, relationship }) {
  const { data, error } = await supabase
    .from(TABLES.PARENT_CHILD_LINK)
    .upsert(
      {
        parent_profile_id: parentProfileId,
        child_profile_id: childId,
        relationship,
      },
      { onConflict: 'parent_profile_id,child_profile_id' }
    )
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

async function upsertFaceEmbedding({ childId, faceEmbeddingBuffer, faceEmbeddingVector }) {
  const payload = {
    child_profile_id: childId,
    updated_at: new Date().toISOString(),
  };

  if (faceEmbeddingBuffer) payload.face_embedding_bytes = faceEmbeddingBuffer;
  if (faceEmbeddingVector) payload.face_embedding_vector = faceEmbeddingVector;

  const { data, error } = await supabase
    .from(TABLES.FACE_EMBEDDING)
    .upsert(payload, { onConflict: 'child_profile_id' })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

async function getChildProfile(childId) {
  const { data, error } = await supabase
    .from(TABLES.CHILD_PROFILE)
    .select('*')
    .eq('id', childId)
    .single();

  if (error) throw error;
  return data;
}

module.exports = {
  registerParentAuth,
  loginParent,
  createParentProfile,
  getParentProfileByAuthId,
  updateParentProfile,
  createChildProfile,
  linkParentChild,
  upsertFaceEmbedding,
  getChildProfile,
};
