import api from './api';

/**
 * Service to handle interaction operations and automatic HCP mapping.
 */
const interactionService = {
  /**
   * Saves an interaction log, automatically mapping or creating the target HCP first.
   * @param {Object} formData - Form details from Redux state
   * @returns {Promise<Object>} Saved interaction details from PostgreSQL
   */
  saveInteraction: async (formData) => {
    try {
      let hcpId = formData.hcpId;
      
      // If we don't have a resolved hcpId in the form state, try to look up or create the HCP
      if (!hcpId && formData.hcpName) {
        // Fetch all HCPs
        const hcpsResponse = await api.get('/hcp');
        const hcpsList = hcpsResponse.data || [];
        
        // Check for case-insensitive match
        const matchedHcp = hcpsList.find(
          (hcp) => hcp.full_name.toLowerCase().trim() === formData.hcpName.toLowerCase().trim()
        );
        
        if (matchedHcp) {
          hcpId = matchedHcp.id;
          console.log(`Resolved existing HCP: ${matchedHcp.full_name} (ID: ${hcpId})`);
        } else {
          // If HCP doesn't exist, create it first
          const placeholderEmail = `${formData.hcpName.toLowerCase().replace(/[^a-z]/g, '')}@hospital.com`;
          const newHcpPayload = {
            full_name: formData.hcpName,
            hospital: formData.hospital || 'Mercy Hospital',
            specialty: formData.specialty || 'General Practice',
            city: 'Boston',
            email: placeholderEmail,
            phone: '555-0100'
          };
          
          console.log("Creating new HCP on-the-fly:", newHcpPayload);
          const newHcpResponse = await api.post('/hcp', newHcpPayload);
          hcpId = newHcpResponse.data.id;
          console.log(`Created new HCP: ${formData.hcpName} (ID: ${hcpId})`);
        }
      }

      // If we still don't have an hcpId, throw error
      if (!hcpId) {
        throw new Error("HCP name could not be resolved or created.");
      }

      // Clean products to match expected formats
      const products = Array.isArray(formData.products) 
        ? formData.products 
        : (formData.products ? [formData.products] : []);

      // Build target payload for POST /api/interactions
      const payload = {
        hcp_id: hcpId,
        interaction_date: formData.date || new Date().toISOString().split('T')[0],
        interaction_type: formData.interactionType || 'Visit',
        products_discussed: products,
        samples_given: formData.samples || null,
        sentiment: formData.sentiment || 'Neutral',
        meeting_summary: formData.summary || '',
        notes: formData.notes || ''
      };
      
      // If followUp date is provided, add it
      if (formData.followUp) {
        payload.follow_up_date = formData.followUp;
      }

      console.log("Posting interaction payload:", payload);
      const response = await api.post('/interactions', payload);
      return response.data;
    } catch (error) {
      console.error("Error inside interactionService.saveInteraction:", error);
      throw error;
    }
  }
};

export default interactionService;
