import React, { useState } from 'react';

const ImageUploader = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [imageName, setImageName] = useState('');
  const [imageAddress, setImageAddress] = useState('');
  const [retrievedImages, setRetrievedImages] = useState([]);
  const [searchName, setSearchName] = useState('');
  const [searchAddress, setSearchAddress] = useState('');

  const handleFileSelect = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      alert('Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('name', imageName);
    formData.append('address', imageAddress);

    try {
      const response = await fetch('http://localhost/imgupload/image-upload-app/backend/upload.php', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        alert('Image uploaded successfully!');
        // Reset form
        setSelectedFile(null);
        setImageName('');
        setImageAddress('');
      } else {
        alert('Upload failed: ' + result.message);
      }
    } catch (error) {
      console.error('Error uploading image', error);
      alert('Upload failed');
    }
  };

  const handleSearch = async () => {
    try {
      const params = new URLSearchParams(
        searchName 
          ? { name: searchName } 
          : { address: searchAddress }
      );

      const response = await fetch(`http://localhost/imgupload/image-upload-app/backend/retrieve.php?${params}`, {
        method: 'GET'
      });

      const result = await response.json();

      if (result.success) {
        setRetrievedImages(result.images);
      } else {
        alert('Retrieval failed: ' + result.message);
      }
    } catch (error) {
      console.error('Error retrieving images', error);
      alert('Retrieval failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 space-y-8">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-xl p-8 space-y-8">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
          Image Management
        </h2>
        
        {/* Upload Section */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-8 space-y-6">
          <h3 className="text-xl font-semibold text-blue-800 mb-6">
            Upload Image
          </h3>
          <form onSubmit={handleUpload} className="space-y-6">
            <div className="space-y-4">
              <label className="block text-gray-700 font-medium">
                Select Image
              </label>
              <input 
                type="file" 
                onChange={handleFileSelect} 
                className="w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-full file:border-0
                  file:text-sm file:font-semibold
                  file:bg-blue-500 file:text-white
                  hover:file:bg-blue-600"
              />
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="block text-gray-700 font-medium">
                  Image Name (Optional)
                </label>
                <input 
                  type="text" 
                  placeholder="Enter image name" 
                  value={imageName}
                  onChange={(e) => setImageName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-md 
                    focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div className="space-y-4">
                <label className="block text-gray-700 font-medium">
                  Image Address (Optional)
                </label>
                <input 
                  type="text" 
                  placeholder="Enter image address" 
                  value={imageAddress}
                  onChange={(e) => setImageAddress(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-md 
                    focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="text-center mt-6">
              <button 
                type="submit" 
                className="bg-blue-600 text-white px-8 py-3 rounded-full 
                  hover:bg-blue-700 transition duration-300 ease-in-out 
                  transform hover:-translate-y-1 shadow-lg"
              >
                Upload Image
              </button>
            </div>
          </form>
        </div>

        {/* Search Section */}
        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-8 space-y-6">
          <h3 className="text-xl font-semibold text-green-800 mb-6">
            Search Images
          </h3>
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-4">
              <label className="block text-gray-700 font-medium">
                Search by Name
              </label>
              <input 
                type="text" 
                placeholder="Enter name to search" 
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-md 
                  focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            
            <div className="space-y-4">
              <label className="block text-gray-700 font-medium">
                Search by Address
              </label>
              <input 
                type="text" 
                placeholder="Enter address to search" 
                value={searchAddress}
                onChange={(e) => setSearchAddress(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-md 
                  focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
          
          <div className="text-center">
            <button 
              onClick={handleSearch} 
              className="bg-green-600 text-white px-8 py-3 rounded-full 
                hover:bg-green-700 transition duration-300 ease-in-out 
                transform hover:-translate-y-1 shadow-lg"
            >
              Search Images
            </button>
          </div>
        </div>

        {/* Retrieved Images Section */}
        <div className="space-y-8">
          <h3 className="text-2xl font-bold text-center text-gray-800 mb-8">
            {retrievedImages.length > 0 ? 'Retrieved Images' : 'No Images Found'}
          </h3>
          
          <div className="grid md:grid-cols-3 sm:grid-cols-2 gap-8">
            {retrievedImages.map((image, index) => (
              <div 
                key={index} 
                className="bg-white border border-gray-200 rounded-lg overflow-hidden 
                  shadow-md hover:shadow-xl transition duration-300 ease-in-out"
              >
                <img 
                  src={image.file_url} 
                  alt={image.name} 
                  className="w-full h-56 object-cover"
                />
                <div className="p-6 space-y-2">
                  <h4 className="font-semibold text-gray-800">
                    {image.name}
                  </h4>
                  <p className="text-gray-600 text-sm">
                    Address: {image.address || 'No address'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageUploader;