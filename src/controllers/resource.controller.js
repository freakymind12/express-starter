const resourceService = require('../services/resource.service');
const { cacheInvalidateByPrefix } = require('../middleware/cache');

const getAllResources = async (req, res) => {
  try {
    const resources = await resourceService.getAllResources();
    return res.json({
      message: 'Resources retrieved successfully',
      resources,
    });
  } catch (error) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve resources',
    });
  }
};

const getResourceById = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const resource = await resourceService.getResourceById(id);

    if (!resource) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Resource not found',
      });
    }

    return res.json({
      message: 'Resource retrieved successfully',
      resource,
    });
  } catch (error) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve resource',
    });
  }
};

const createResource = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Name is required',
      });
    }

    const newResource = await resourceService.createResource(name);

    const response = {
      message: 'Resource created successfully',
      resource: newResource,
    };
    // invalidate caches for resources list/detail
    cacheInvalidateByPrefix('resources:');
    return res.status(201).json(response);
  } catch (error) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create resource',
    });
  }
};

const updateResource = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Name is required',
      });
    }

    // Check if resource exists before updating
    const existingResource = await resourceService.getResourceById(id);
    if (!existingResource) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Resource not found',
      });
    }

    const updatedResource = await resourceService.updateResource(id, name);

    const response = {
      message: 'Resource updated successfully',
      resource: updatedResource,
    };
    cacheInvalidateByPrefix('resources:');
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update resource',
    });
  }
};

const deleteResource = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    // Check if resource exists before deleting
    const existingResource = await resourceService.getResourceById(id);
    if (!existingResource) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Resource not found',
      });
    }

    await resourceService.deleteResource(id);

    const response = { message: 'Resource deleted successfully' };
    cacheInvalidateByPrefix('resources:');
    return res.json(response);
  } catch (error) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to delete resource',
    });
  }
};

module.exports = {
  getAllResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
};
