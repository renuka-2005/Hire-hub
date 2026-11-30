import Company from '../models/Company.model.js';
import Job from '../models/Job.model.js';

// @GET /api/companies
export const getAllCompanies = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, type, industry, sortBy = 'name', order = 'asc' } = req.query;
    const filter = { isActive: true };
    if (type) filter.type = type;
    if (industry) filter.industry = industry;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const companies = await Company.find(filter)
      .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Company.countDocuments(filter);
    res.json({ success: true, data: companies, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @GET /api/companies/:id
export const getCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });

    const activeJobs = await Job.find({ company: company._id, status: 'active' }).select('title type salaryMin salaryMax applicationDeadline');

    res.json({ success: true, data: { ...company.toObject(), activeJobs } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @POST /api/companies - TPO only
export const createCompany = async (req, res) => {
  try {
    const companyData = { ...req.body };
    if (req.file) {
      companyData.logo = req.file.path;
      companyData.logoPublicId = req.file.filename;
    }

    const company = await Company.create(companyData);
    res.status(201).json({ success: true, data: company, message: 'Company added successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PUT /api/companies/:id - TPO only
export const updateCompany = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.logo = req.file.path;
      updateData.logoPublicId = req.file.filename;
    }

    const company = await Company.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });

    res.json({ success: true, data: company, message: 'Company updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @DELETE /api/companies/:id - TPO only
export const deleteCompany = async (req, res) => {
  try {
    const company = await Company.findByIdAndDelete(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });

    res.json({ success: true, message: 'Company deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @PATCH /api/companies/:id/toggle - TPO only
export const toggleCompanyStatus = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });

    company.isActive = !company.isActive;
    await company.save();

    res.json({ success: true, message: `Company ${company.isActive ? 'activated' : 'deactivated'}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
